
import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface DataPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalItems: number;
    itemsPerPage: number;
    onItemsPerPageChange?: (limit: number) => void;
    label?: string;
}

export const DataPagination: React.FC<DataPaginationProps> = ({
    currentPage,
    totalPages,
    onPageChange,
    totalItems,
    itemsPerPage,
    onItemsPerPageChange,
    label = 'items'
}) => {
    if (totalItems === 0) return null;

    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const maxVisiblePages = 7;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push('...');

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
                if (i > 1 && i < totalPages) pages.push(i);
            }

            if (currentPage < totalPages - 2) pages.push('...');
            if (totalPages > 1) pages.push(totalPages);
        }
        return pages;
    };

    const startIdx = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
    const endIdx = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-2 border-t bg-white/50 dark:bg-gray-950/50 mt-2 rounded-b-xl">
            <div className="flex items-center gap-4 order-2 sm:order-1">
                <div className="text-sm text-muted-foreground whitespace-nowrap">
                    Showing <span className="font-semibold text-foreground">{startIdx}</span> to{' '}
                    <span className="font-semibold text-foreground">{endIdx}</span> of{' '}
                    <span className="font-semibold text-foreground">{totalItems}</span> {label}
                </div>
                {onItemsPerPageChange && (
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground hidden lg:inline">per page:</span>
                        <Select
                            value={String(itemsPerPage)}
                            onValueChange={(val) => onItemsPerPageChange(Number(val))}
                        >
                            <SelectTrigger className="h-8 w-[70px] text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="25">25</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                                <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-1 order-1 sm:order-2">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex items-center gap-1">
                    {getPageNumbers().map((page, idx) => (
                        <React.Fragment key={idx}>
                            {page === '...' ? (
                                <div className="flex h-8 w-8 items-center justify-center">
                                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                </div>
                            ) : (
                                <Button
                                    variant={currentPage === page ? 'default' : 'outline'}
                                    size="sm"
                                    className={`h-8 min-w-[32px] px-2 transition-all ${currentPage === page ? 'shadow-md scale-105' : 'hover:scale-105'}`}
                                    onClick={() => onPageChange(page as number)}
                                >
                                    {page}
                                </Button>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                >
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};
