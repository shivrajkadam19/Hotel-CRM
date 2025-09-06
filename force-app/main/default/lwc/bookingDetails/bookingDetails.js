import { LightningElement, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';
import getRoomsForReservation from '@salesforce/apex/BookingController.getRoomsForReservation';
import getRequestsforReservation from '@salesforce/apex/ServiceRequestController.getRequestsforReservation';
import getBookingById from '@salesforce/apex/BookingController.getBookingById';
import { refreshApex } from '@salesforce/apex';
import cancelBookingModal from 'c/cancelBookingModal';

export default class BookingDetails extends NavigationMixin(LightningElement) {

    id;
    name;

    @track lineItems = [];
    @track serviceRequests = [];
    @track booking;
    @track error;

    payments = [];

    // Tab state
    activeTab = 'related';

    // store wire results
    wiredBookingResult;
    wiredRequestsResult;
    wiredRoomsResult;

    // Get URL state params
    @wire(CurrentPageReference)
    getStateParameters(currentPageReference) {
        if (currentPageReference) {
            const state = currentPageReference.state || {};
            if (state.id) {
                this.id = state.id;
                console.log('id', this.id);
                if (this.wiredRequestsResult) {
                    refreshApex(this.wiredRequestsResult);
                }
            }
            if (state.name) this.name = state.name;
        }
    }


    // Columns for service requests
    serviceRequestColumns = [
        { label: 'Room', fieldName: 'room', type: 'text' },
        { label: 'Request Type', fieldName: 'requestType', type: 'text' },
        { label: 'Requested Date', fieldName: 'requestedDate', type: 'date' },
        { label: 'Status', fieldName: 'status', type: 'text' },
        {
            type: 'button',
            typeAttributes: {
                label: 'View Details',
                name: 'view_details',
                variant: 'brand-outline'
            }
        }
    ];

    // Columns for reservation line items
    lineItemColumns = [
        { label: 'Room Number', fieldName: 'RoomName', type: 'text' },
        { label: 'Room Type', fieldName: 'RoomType', type: 'text' },
        { label: 'Capacity', fieldName: 'Capacity', type: 'text' },
        { label: 'Price per Night', fieldName: 'Price_per_Night__c', type: 'text' },
        { label: 'Number of Nights', fieldName: 'Number_of_Nights__c', type: 'text' },
        { label: 'Total Price', fieldName: 'Line_Total__c', type: 'text' },
    ];

    @wire(getRequestsforReservation, { reservationId: '$id' })
    wiredRequests(result) {
        this.wiredRequestsResult = result;
        if (result.data) {
            console.log('Service Requests from Apex:', JSON.stringify(result.data));
            this.serviceRequests = result.data.map(item => ({
                Id: item.Id,
                Name: item.Name,
                Room: item.Room__r ? item.Room__r.Name : '',
                RequestType: item.Request_Type__c,
                RequestedDate: item.Requested_Date__c,
                Status: item.Status__c,
                Description: item.Description__c
            }));

        } else if (result.error) {
            this.serviceRequests = [];
            console.error('Error fetching service requests:', result.error);
        }
    }


    @wire(getRoomsForReservation, { reservationId: '$id' })
    wiredRooms(result) {
        this.wiredRoomsResult = result;
        if (result.data) {
            this.lineItems = result.data.map(item => ({
                ...item,
                RoomName: item.Room__r?.Name,
                RoomType: item.Room__r?.Room_Type__c,
                Capacity: item.Room__r?.Capacity__c
            }));
        } else if (result.error) {
            this.lineItems = [];
        }
    }

    @wire(getBookingById, { reservationId: '$id' })
    wiredBooking(result) {
        this.wiredBookingResult = result;
        if (result.data) {
            this.reservation = result.data;
        } else if (result.error) {
            console.error(result.error);
        }
    }

    // ✅ Computed property for cancellation reason display
    get showCancellationReason() {
        return (
            this.reservation &&
            this.reservation.Status__c === 'Cancelled' &&
            this.reservation.Cancellation_Reason__c
        );
    }


    // ✅ refresh on tab change
    async switchTab(event) {
        this.activeTab = event.target.value;
        await Promise.all([
            refreshApex(this.wiredBookingResult),
            refreshApex(this.wiredRequestsResult),
            refreshApex(this.wiredRoomsResult)
        ]);
    }

    navigateBack() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { 
                pageName: 'booking' 
            }
        });
    }


    // ------------------------
    // Demo Actions (keep existing)
    // ------------------------
    handleEdit() {
        this.showToast('Edit', 'Edit reservation (demo).', 'info');
    }
    handleMore(event) {
        this.showToast('More Action', `You selected ${event.detail.value}`, 'info');
    }
    handleNewRoom() {
        this.showToast('New Room', 'Open create-room flow (demo).', 'info');
    }
    handleNewLineItem() {
        this.showToast('New Line Item', 'Open create-line-item flow (demo).', 'info');
    }
    handleNewServiceRequest() {
        this.showToast('New Service Request', 'Open create-service-request flow (demo).', 'info');
    }
    handleNewPayment() {
        this.showToast('New Payment', 'Open create-payment flow (demo).', 'info');
    }
    handleViewAllLineItems() {
        this.showToast('View All', 'Show all reservation line items (demo).', 'info');
    }

    openRoom() {
        this.showToast('Open Room', 'Open room details (demo).', 'info');
    }
    openLineItem() {
        this.showToast('Open Line Item', 'Open line item details (demo).', 'info');
    }
    openServiceRequest() {
        this.showToast('Open Service Request', 'Open service request details (demo).', 'info');
    }
    openPayment() {
        this.showToast('Open Payment', 'Open payment details (demo).', 'info');
    }

    handleCheckIn() {
        this.showToast('Check In', 'Check-in completed (demo).', 'success');
    }
    handleCancel() {
        this.showToast('Cancel', 'Reservation cancelled (demo).', 'warning');
    }
    handleRefund() {
        this.showToast('Refund', 'Refund initiated (demo).', 'success');
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    async openCancelBookingModal() {
        const result = await cancelBookingModal.open({
            size: 'small',
            description: 'Cancel booking',
            bookingId: this.id,
            bookingName: this.name
        });

        if (result?.status === 'success') {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: `Booking ${bookingName} cancelled successfully.`,
                    variant: 'success'
                })
            );

            await refreshApex(this.wiredBookingResult);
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
