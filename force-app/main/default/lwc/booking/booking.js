import { LightningElement, track, wire } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import { refreshApex } from '@salesforce/apex';
import NewBookingModal from 'c/newBookingModal';
import getBookings from '@salesforce/apex/BookingController.getBookings';
import cancelBookingModal from 'c/cancelBookingModal';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class Booking extends NavigationMixin(LightningElement) {
    @track selectedStatus = '';
    @track bookings = [];
    @track error;

    wiredBookingsResult;

    // Wire Apex call
    @wire(getBookings)
    wiredBookings(result) {
        this.wiredBookingsResult = result;
        const { error, data } = result;

        console.log('--- wiredBookings called ---');
        if (data) {
            console.log('Raw bookings:', JSON.stringify(data));
            this.bookings = data.map(res => ({
                id: res.Id,
                name: res.Name,
                status: res.Status__c,
                date: res.Check_In_Date__c
            }));
            this.error = undefined;
            console.log('Transformed bookings:', JSON.stringify(this.bookings));
        } else if (error) {
            console.error('Error fetching bookings:', JSON.stringify(error));
            this.error = error;
            this.bookings = [];
        }
    }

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
        { label: 'Check-In Date', fieldName: 'date', type: 'date' },
        {
            type: 'action',
            typeAttributes: {
                rowActions: [
                    { label: 'View', name: 'navigateToDetail' },
                    { label: 'Cancel', name: 'cancel', iconName: 'utility:delete', destructive: true }
                ]
            }
        }
    ];


    get statusOptions() {
        return [
            { label: 'All', value: '' },
            { label: 'Upcoming', value: 'Requested' },
            { label: 'Confirmed', value: 'Confirm' },
            { label: 'Cancelled', value: 'Cancel' }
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
        console.log('Filter changed to:', this.selectedStatus);
    }

    handleCreateBooking() {
        alert('Create Booking button clicked!');
    }

    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        console.log('Row action:', actionName, row);

        switch (actionName) {
            case 'navigateToDetail':
                this.navigateToBookingDetail(row.id, row.name);
                break;
            case 'cancel':
                this.openCancelBookingModal(row.id, row.name);
                break;
            default:
                console.log('Unknown row action:', actionName);
                break;
        }

    }

    navigateToBookingDetail(id, name) {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'bookingDetails__c'
            },
            state: {
                id: id,
                name: name
            }
        });
    }

    async openCreateBookingModal() {
        const result = await NewBookingModal.open({
            size: 'large',
            description: 'Create a new reservation',
            label: 'Create Reservation'
        });
        console.log(result);
        // if (result === 'success') {
        //     console.log('Reservation created, refreshing bookings...');
        //     await refreshApex(this.wiredBookingsResult);
        // }
    }

    async openCancelBookingModal(bookingId, bookingName) {
        const result = await cancelBookingModal.open({
            size: 'small',
            description: 'Cancel booking',
            bookingId: bookingId,
            bookingName: bookingName
        });

        if (result?.status === 'success') {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: `Booking ${bookingName} cancelled successfully.`,
                    variant: 'success'
                })
            );

            await refreshApex(this.wiredBookingsResult);
        }
        else if (result?.status === 'error') {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: result.message,
                    variant: 'error'
                })
            );
        }
    }

}