'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Medication, MedicationsResponse } from '@/interfaces/medication';
import FloatingActionButton from '@/components/layouts/FabButton';
import medicationService from '@/services/domains/medicationService';
import { useSearch } from '@/contexts/SearchContext';
import Pagination from '@/components/layouts/Pagination';
import CardMedication from '@/components/cards/cardMedication/CardMedication';
import { localNotificationService } from '@/services/device/LocalNotificationService';

export default function MedicationScheduleScreen() {
    const [medications, setMedications] = useState<Medication[]>([]);
    const [loading, setLoading] = useState(true);
    const { searchValue } = useSearch();
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
    });

    const fetchMedications = useCallback(
        async (search: string = '', page: number = 1) => {
            setLoading(true);

            try {
                const response: MedicationsResponse =
                    await medicationService.searchMedications(search, page, 10);

                setMedications(response.medications);
                setPagination(response.pagination);
            } catch (error) {
                console.error('Erro ao buscar medicamentos:', error);
                setMedications([]);
                setPagination({
                    currentPage: 1,
                    totalPages: 1,
                    hasNext: false,
                    hasPrev: false,
                });
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    const syncActiveMedications = useCallback(async () => {
        try {
            const activeMedications =
                await medicationService.findMedicationsActive();

            await localNotificationService.syncMedicationNotifications(
                activeMedications,
            );
        } catch (error) {
            console.error(
                '[LembraMed] Erro ao sincronizar notificações:',
                error,
            );
        }
    }, []);

    useEffect(() => {
        fetchMedications(searchValue, 1);
    }, [searchValue, fetchMedications]);

    useEffect(() => {
        syncActiveMedications();
    }, [syncActiveMedications]);

    const handleMedicationCreated = useCallback(async () => {
        await fetchMedications(searchValue, 1);
        await syncActiveMedications();
    }, [fetchMedications, searchValue, syncActiveMedications]);

    const handlePageChange = (page: number) => {
        fetchMedications(searchValue, page);
    };

    if (loading) {
        return (
            <div className="min-h-full bg-gray-50">
                <div className="mx-auto lg:px-8">
                    <div className="mb-4">
                        <h1 className="text-2xl mb-2 font-bold text-gray-900 text-center">
                            Lista de Medicamentos
                        </h1>
                        <div className="h-px w-full bg-gray-300" />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {[...Array(6)].map((_, index) => (
                            <div
                                key={index}
                                className="bg-white rounded-lg shadow-md p-4 border border-gray-200 animate-pulse"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 space-y-2">
                                        <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-gray-50">
            <div className="mx-auto lg:px-8 pb-24">
                <div className="mb-4">
                    <h1 className="text-2xl mb-2 font-bold text-gray-900 text-center">
                        Lista de Medicamentos
                    </h1>
                    <div className="h-px w-full bg-gray-300" />
                </div>

                {medications.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">
                            {searchValue
                                ? `Nenhum medicamento encontrado para "${searchValue}"`
                                : 'Nenhum medicamento cadastrado.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {medications.map((medication) => (
                                <CardMedication
                                    key={medication.id}
                                    medicationData={medication}
                                    onUpdate={async () => {
                                        await fetchMedications(
                                            searchValue,
                                            pagination.currentPage,
                                        );

                                        await syncActiveMedications();
                                    }}
                                />
                            ))}
                        </div>

                        {pagination.totalPages > 1 && (
                            <div className="mt-6 flex justify-center">
                                <Pagination
                                    currentPage={pagination.currentPage}
                                    totalPages={pagination.totalPages}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        )}
                    </>
                )}
            </div>

            <FloatingActionButton
                screen="medicationScreen"
                onMedicationCreated={handleMedicationCreated}
            />
        </div>
    );
}
