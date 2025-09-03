import { LightningElement, track } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

export default class Booking extends NavigationMixin(LightningElement) {
    @track selectedStatus = '';
    @track bookings = [
        { id: '1', name: 'RES-0001', status: 'Upcoming', date: '2025-09-10' },
        { id: '2', name: 'RES-0002', status: 'Completed', date: '2025-08-15' },
        { id: '3', name: 'RES-0003', status: 'Previous', date: '2025-07-20' }
    ];

    columns = [
        {
            label: 'Booking Number',
            fieldName: 'name',
            type: 'button',
            typeAttributes: {
                label: { fieldName: 'name' },
                variant: 'base',
                name: 'navigateToDetail'
            }
        },
        { label: 'Status', fieldName: 'status' },
        { label: 'Date', fieldName: 'date', type: 'date' }
    ];

    get statusOptions() {
        return [
            { label: 'All', value: '' },
            { label: 'Upcoming', value: 'Upcoming' },
            { label: 'Completed', value: 'Completed' },
            { label: 'Previous', value: 'Previous' }
        ];
    }

    get filteredBookings() {
        if (!this.selectedStatus) {
            return this.bookings;
        }
        return this.bookings.filter(
            booking => booking.status === this.selectedStatus
        );
    }

    handleFilterChange(event) {
        this.selectedStatus = event.detail.value;
    }

    handleCreateBooking() {
        alert('Create Booking button clicked!');
    }

    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        if (actionName === 'navigateToDetail') {
            this.navigateToBookingDetail(row.name); // pass record Name
        }
    }

    navigateToBookingDetail(bookingName) {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'bookingDetails__c' // API Name of your Experience Cloud page
            },
            state: {
                bookingName: bookingName
            }
        });
    }

}
