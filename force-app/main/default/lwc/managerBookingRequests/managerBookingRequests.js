import { LightningElement, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getPendingBookings from '@salesforce/apex/BookingControllerManager.getPendingBookings';
import confirmBooking from '@salesforce/apex/BookingControllerManager.confirmBooking';
import rejectBooking from '@salesforce/apex/BookingControllerManager.rejectBooking';

const columns = [
    { label: 'Booking Number', fieldName: 'name' },
    {
        label: 'Status',
        fieldName: 'status',
        type: 'text',
        cellAttributes: { class: { fieldName: 'statusClass' } }
    },
    { label: 'Check-In Date', fieldName: 'date', type: 'date' },
    {
        type: 'button',
        typeAttributes: { label: 'Approve', name: 'approve', variant: 'success' }
    },
    {
        type: 'button',
        typeAttributes: { label: 'Reject', name: 'reject', variant: 'destructive' }
    }
];

export default class ManagerBookingRequests extends LightningElement {
    @track bookings = [];
    @track error;
    wiredBookingsResult;

    columns = columns;

    @wire(getPendingBookings)
    wiredBookings(result) {
        this.wiredBookingsResult = result;
        const { data, error } = result;

        if (data) {
            this.bookings = data.map(res => ({
                id: res.Id,
                name: res.Name,
                status: res.Status__c,
                date: res.Check_In_Date__c,
                statusClass: this.getStatusClass(res.Status__c)
            }));
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.bookings = [];
        }
    }

    getStatusClass(status) {
        switch (status) {
            case 'Confirmed': return 'slds-badge slds-theme_success';
            case 'Rejected': return 'slds-badge slds-theme_error';
            case 'Requested': return 'slds-badge slds-theme_inverse';
            default: return '';
        }
    }

    async handleRowAction(event) {
        const action = event.detail.action.name;
        const row = event.detail.row;

        if (action === 'approve') {
            await this.handleApprove(row.id, row.name);
        } else if (action === 'reject') {
            await this.handleReject(row.id, row.name);
        }
    }

    async handleApprove(reservationId, bookingName) {
        try {
            await confirmBooking({ reservationId });
            this.showToast('Success', `Booking ${bookingName} approved.`, 'success');
            await refreshApex(this.wiredBookingsResult);
        } catch (error) {
            this.showToast('Error', error.body?.message || 'Error approving booking', 'error');
        }
    }

    async handleReject(reservationId, bookingName) {
        const cancellationReason = prompt(`Enter reason for rejecting booking ${bookingName}:`);
        if (!cancellationReason) return;

        try {
            await rejectBooking({ reservationId, cancellationReason });
            this.showToast('Success', `Booking ${bookingName} rejected.`, 'success');
            await refreshApex(this.wiredBookingsResult);
        } catch (error) {
            this.showToast('Error', error.body?.message || 'Error rejecting booking', 'error');
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
