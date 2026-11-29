import { Medication } from '@/interfaces/medication';
import { Capacitor } from '@capacitor/core';
import {
    LocalNotifications,
    type LocalNotificationSchema,
} from '@capacitor/local-notifications';

const CHANNELS = {
    reminders: 'medication_reminders_v2',
    alerts: 'medication_alerts_v2',
} as const;

const NOTIFICATION_SOURCE = 'lembramed';

const REMINDER_INTERVAL_MINUTES = 5;
const MAX_REMINDER_MINUTES = 30;
const DOSE_TOLERANCE_PERCENTAGE = 0.25;

interface NotificationMetadata {
    source: string;
    type: 'initial' | 'reminder';
    medicationId: string;
    doseDate: string;
}

class LocalNotificationService {
    private isNative(): boolean {
        return Capacitor.isNativePlatform();
    }

    private getTolerance(intervalInHours: number): number {
        return Math.floor(intervalInHours * 60 * DOSE_TOLERANCE_PERCENTAGE);
    }

    private generateNotificationId(value: string): number {
        let hash = 0;

        for (let index = 0; index < value.length; index++) {
            hash = (hash * 31 + value.charCodeAt(index)) | 0;
        }

        // Capacitor exige um identificador inteiro.
        return (Math.abs(hash) % 2_000_000_000) + 1;
    }

    private getNotificationId(
        medicationId: string,
        doseDate: Date,
        type: 'initial' | 'reminder',
        reminderMinute = 0,
    ): number {
        return this.generateNotificationId(
            `${medicationId}-${doseDate.toISOString()}-${type}-${reminderMinute}`,
        );
    }

    async requestPermission(): Promise<boolean> {
        if (!this.isNative()) {
            return false;
        }

        let permission = await LocalNotifications.checkPermissions();

        if (permission.display !== 'granted') {
            permission = await LocalNotifications.requestPermissions();
        }

        return permission.display === 'granted';
    }

    async createAndroidChannels(): Promise<void> {
        if (Capacitor.getPlatform() !== 'android') {
            return;
        }

        await LocalNotifications.createChannel({
            id: CHANNELS.reminders,
            name: 'Lembretes de medicamentos',
            description: 'Avisos sobre os horários dos medicamentos.',
            importance: 4,
            vibration: true,
            sound: 'lembramed_alert',
        });

        await LocalNotifications.createChannel({
            id: CHANNELS.alerts,
            name: 'Alertas importantes',
            description: 'Alertas sobre doses e medicamentos.',
            importance: 4,
            vibration: true,
            sound: 'lembramed_alert',
        });
    }

    private async getManagedPendingNotifications() {
        const result = await LocalNotifications.getPending();

        return result.notifications.filter(
            (notification) =>
                (notification.extra as NotificationMetadata | undefined)
                    ?.source === NOTIFICATION_SOURCE,
        );
    }

    /**
     * Remove os agendamentos locais de um medicamento.
     *
     * Deve ser chamado somente quando a dose for efetivamente confirmada
     * ou quando o medicamento for removido/desativado.
     */
    async cancelMedicationNotifications(medicationId: string): Promise<void> {
        if (!this.isNative()) {
            return;
        }

        const pending = await this.getManagedPendingNotifications();

        const notificationsToCancel = pending
            .filter((notification) => {
                const extra = notification.extra as
                    | NotificationMetadata
                    | undefined;

                return extra?.medicationId === medicationId;
            })
            .map((notification) => ({
                id: notification.id,
            }));

        if (notificationsToCancel.length === 0) {
            return;
        }

        await LocalNotifications.cancel({
            notifications: notificationsToCancel,
        });
    }

    /**
     * Agenda a próxima dose e seus lembretes.
     */
    async scheduleMedicationNotifications(
        medication: Medication,
    ): Promise<void> {
        if (!this.isNative()) {
            return;
        }

        const intervalInHours = medication.doseinterval?.intervalinhours;

        if (
            !medication.id ||
            !medication.name ||
            !medication.hournextdose ||
            !intervalInHours ||
            intervalInHours <= 0
        ) {
            console.warn(
                '[LembraMed] Medicamento ignorado: dados insuficientes.',
                medication,
            );

            return;
        }

        const doseDate = new Date(medication.hournextdose);

        console.log('[LembraMed] Diagnóstico de horário:', {
            medication: medication.name,
            received: medication.hournextdose,
            parsed: doseDate.toString(),
            parsedISO: doseDate.toISOString(),
            now: new Date().toString(),
            doseTimestamp: doseDate.getTime(),
            nowTimestamp: Date.now(),
            isFuture: doseDate.getTime() > Date.now(),
        });

        if (Number.isNaN(doseDate.getTime())) {
            console.warn(
                '[LembraMed] Horário da próxima dose inválido:',
                medication,
            );

            return;
        }

        // Evita duplicações caso o medicamento já tenha sido agendado.
        await this.cancelMedicationNotifications(medication.id);

        const now = Date.now();
        const notifications: LocalNotificationSchema[] = [];

        const doseDateISO = doseDate.toISOString();

        const initialId = this.getNotificationId(
            medication.id,
            doseDate,
            'initial',
        );

        if (doseDate.getTime() > now) {
            notifications.push({
                id: initialId,
                title: '💊 Hora do Medicamento',
                body: `Está na hora de tomar ${medication.name}.`,
                channelId: CHANNELS.reminders,
                schedule: {
                    at: doseDate,
                    allowWhileIdle: true,
                },
                extra: {
                    source: NOTIFICATION_SOURCE,
                    type: 'initial',
                    medicationId: medication.id,
                    doseDate: doseDateISO,
                } satisfies NotificationMetadata,
            });
        }

        const tolerance = this.getTolerance(intervalInHours);

        const reminderWindow = Math.min(MAX_REMINDER_MINUTES, tolerance);

        for (
            let minute = REMINDER_INTERVAL_MINUTES;
            minute <= reminderWindow;
            minute += REMINDER_INTERVAL_MINUTES
        ) {
            const reminderDate = new Date(doseDate.getTime() + minute * 60_000);

            // Não agenda notificações que já deveriam ter sido exibidas.
            if (reminderDate.getTime() <= now) {
                continue;
            }

            const reminderId = this.getNotificationId(
                medication.id,
                doseDate,
                'reminder',
                minute,
            );

            notifications.push({
                id: reminderId,
                title: '⏰ Lembrete de Medicamento',
                body: `Você ainda não confirmou ${medication.name}.`,
                channelId: CHANNELS.reminders,
                schedule: {
                    at: reminderDate,
                    allowWhileIdle: true,
                },
                extra: {
                    source: NOTIFICATION_SOURCE,
                    type: 'reminder',
                    medicationId: medication.id,
                    doseDate: doseDateISO,
                } satisfies NotificationMetadata,
            });
        }

        console.log('[LembraMed] Resultado do agendamento:', {
            medication: medication.name,
            doseDate: doseDate.toString(),
            now: new Date().toString(),
            tolerance,
            reminderWindow,
            notifications: notifications.map(({ id, title, schedule }) => ({
                id,
                title,
                at: schedule?.at,
            })),
        });

        if (notifications.length === 0) {
            return;
        }

        await LocalNotifications.schedule({
            notifications,
        });

        console.log(
            `[LembraMed] ${notifications.length} notificações agendadas para ${medication.name}.`,
        );

        const pending = await LocalNotifications.getPending();

        console.log(
            '[LembraMed] Notificações pendentes:',
            pending.notifications.filter(
                (notification) =>
                    (notification.extra as NotificationMetadata | undefined)
                        ?.source === NOTIFICATION_SOURCE,
            ),
        );
    }

    async syncMedicationNotifications(
        medications: Medication[],
    ): Promise<boolean> {
        if (!this.isNative()) {
            return false;
        }

        const hasPermission = await this.requestPermission();

        if (!hasPermission) {
            console.warn(
                '[LembraMed] Permissão para notificações não concedida.',
            );

            return false;
        }

        await this.createAndroidChannels();

        // Remove apenas notificações que pertencem ao LembraMed.
        // Não interfere em notificações de outros recursos do aplicativo.
        const pending = await this.getManagedPendingNotifications();

        if (pending.length > 0) {
            await LocalNotifications.cancel({
                notifications: pending.map((notification) => ({
                    id: notification.id,
                })),
            });
        }

        for (const medication of medications) {
            await this.scheduleMedicationNotifications(medication);
        }

        console.log(
            `[LembraMed] Sincronização concluída. Medicamentos: ${medications.length}.`,
        );

        return true;
    }

    /**
     * Cancela os agendamentos de um medicamento após confirmação efetiva.
     */
    async onDoseConfirmed(medicationId: string): Promise<void> {
        await this.cancelMedicationNotifications(medicationId);
    }

    /**
     * Cancela os agendamentos quando um medicamento é excluído
     * ou desativado.
     */
    async onMedicationRemoved(medicationId: string): Promise<void> {
        await this.cancelMedicationNotifications(medicationId);
    }

    async debugChannels(): Promise<void> {
        if (Capacitor.getPlatform() !== 'android') {
            return;
        }

        const result = await LocalNotifications.listChannels();

        console.log(
            '[LembraMed] Canais registrados:',
            JSON.stringify(result.channels, null, 2),
        );
    }

    async scheduleTestNotification(): Promise<void> {
        const hasPermission = await this.requestPermission();

        if (!hasPermission) {
            throw new Error('Permissão para notificações não concedida.');
        }

        await this.createAndroidChannels();

        await LocalNotifications.schedule({
            notifications: [
                {
                    id: 999999,
                    title: 'LembraMed 💊',
                    body: 'Teste da notificação nativa com som personalizado.',
                    channelId: CHANNELS.reminders,
                    schedule: {
                        at: new Date(Date.now() + 10_000),
                        allowWhileIdle: true,
                    },
                    extra: {
                        source: NOTIFICATION_SOURCE,
                        type: 'initial',
                        medicationId: 'test',
                        doseDate: new Date().toISOString(),
                    } satisfies NotificationMetadata,
                },
            ],
        });
    }
}

export const localNotificationService = new LocalNotificationService();
