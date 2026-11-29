'use client';

import { toast } from 'sonner';
import { useCallback, useEffect, useState } from 'react';
import contactService from '@/services/domains/contactService';
import { localNotificationService } from '@/services/device/LocalNotificationService';
import { Contact, ContactsResponse } from '@/interfaces/contact';
import { useSearch } from '@/contexts/SearchContext';
import FloatingActionButton from '@/components/layouts/FabButton';
import CardContact from '@/components/cards/CardContact';
import Pagination from '@/components/layouts/Pagination';

export default function ContactScreen() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isSchedulingNotification, setIsSchedulingNotification] =
        useState(false);
    const [loading, setLoading] = useState(true);
    const { searchValue } = useSearch();
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
    });

    const fetchContacts = useCallback(
        async (search: string = '', page: number = 1) => {
            setLoading(true);

            try {
                const response: ContactsResponse =
                    await contactService.searchContacts(search, page, 12);
                setContacts(response.contacts);
                setPagination(response.pagination);
            } catch (error) {
                console.error('Erro ao buscar contatos:', error);
                setContacts([]);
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

    useEffect(() => {
        fetchContacts(searchValue, 1);
    }, [searchValue, fetchContacts]);

    const handleContactCreated = useCallback(() => {
        fetchContacts(searchValue, 1);
    }, [fetchContacts, searchValue]);

    const handlePageChange = (page: number) => {
        fetchContacts(searchValue, page);
    };

    if (loading) {
        return (
            <div className="min-h-full bg-gray-50">
                <div className="mx-auto lg:px-8">
                    <div className="mb-4">
                        <h1 className="text-2xl mb-2 font-bold text-gray-900 text-center">
                            Lista de Contatos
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
                                        <div className="h-4 bg-gray-200 rounded w-2/4"></div>
                                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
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
            <div className="mx-auto lg:px-8">
                <div className="mb-4">
                    <h1 className="text-2xl mb-2 font-bold text-gray-900 text-center">
                        Lista de Contatos
                    </h1>
                    <div className="h-px w-full bg-gray-300" />
                </div>

                {contacts.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">
                            {searchValue
                                ? `Nenhum contato encontrado para "${searchValue}"`
                                : 'Nenhum contato encontrado.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {contacts.map((contact) => (
                                <CardContact
                                    key={contact.id}
                                    contactData={contact}
                                    onUpdate={() =>
                                        fetchContacts(
                                            searchValue,
                                            pagination.currentPage,
                                        )
                                    }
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
                screen="contactScreen"
                onContactCreated={handleContactCreated}
            />
        </div>
    );
}
