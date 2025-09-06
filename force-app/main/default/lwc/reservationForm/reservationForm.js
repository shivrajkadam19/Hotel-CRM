import { track } from 'lwc';
import LightningModal from 'lightning/modal';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import createBooking from '@salesforce/apex/BookingController.createBooking';

export default class ReservationForm extends LightningModal {
    @track checkInDate;
    @track checkOutDate;
    @track numberOfGuests;

    handleChange(event) {
        const field = event.target.dataset.field;
        this[field] = event.target.value;
    }

    handleClose() {
        this.close('cancel');
    }

    // 🔹 Validate all inputs
    validateFields() {
        let isValid = true;

        // validate all lightning-inputs inside this modal
        this.template.querySelectorAll('lightning-input').forEach(input => {
            input.reportValidity();
            if (!input.checkValidity()) {
                isValid = false;
            }
        });

        // extra validation: check-in < check-out
        if (this.checkInDate && this.checkOutDate && this.checkOutDate <= this.checkInDate) {
            isValid = false;
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Validation Error',
                    message: 'Check-Out Date must be after Check-In Date.',
                    variant: 'error',
                })
            );
        }

        return isValid;
    }

    async handleSubmit() {
        // 🔹 stop if invalid
        if (!this.validateFields()) {
            console.warn('Validation failed, stopping submit.');
            return;
        }

        try {
            console.log('Creating reservation with:', this.checkInDate, this.checkOutDate, this.numberOfGuests);

            const reservationId = await createBooking({
                checkInDate: this.checkInDate,
                checkOutDate: this.checkOutDate,
                numberOfGuests: parseInt(this.numberOfGuests, 10),
            });

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Reservation created with Id: ' + reservationId,
                    variant: 'success',
                })
            );

            this.close('success');
            
        } catch (error) {
            console.error('Error creating reservation', error);
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: error.body?.message || 'Failed to create reservation',
                    variant: 'error',
                })
            );
        }
    }
}
