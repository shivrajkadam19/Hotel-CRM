import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import cancelBooking from '@salesforce/apex/BookingController.cancelBooking';

export default class cancelBookingModal extends LightningModal {

    @api bookingId; 
    cancelReason = '';

    handleChange(event) {
        this.cancelReason = event.target.value;
    }

    handleCancel() {
        this.close({ status: 'cancel' });
    }

    async handleConfirm() {
        console.log('Booking Id:', this.bookingId);
        console.log('Reason:', this.cancelReason);

        try {
            const cancelledId = await cancelBooking({
                reservationId: this.bookingId,
                cancellationReason: this.cancelReason
            });

            // ✅ pass back booking Id and reason
            this.close({
                status: 'success',
                bookingId: cancelledId,
                reason: this.cancelReason
            });

        } catch (error) {
            console.error('Error cancelling booking:', error);
            this.close({
                status: 'error',
                message: error.body?.message || 'Something went wrong'
            });
        }
    }
}
