import { LightningElement, track } from 'lwc';
import LightningModal from 'lightning/modal';

export default class complaintModal extends LightningModal {
    @track subject = '';
    @track description = '';

    handleInputChange(event) {
        const field = event.target.dataset.field;
        this[field] = event.target.value;
    }

    handleClose() {
        this.close(); // Closes the modal
    }

    handleSubmit() {
        // For now, just close modal and log values
        console.log('Submitted Complaint:', {
            subject: this.subject,
            description: this.description
        });
        this.close('submitted'); // You can use this result in the parent later
    }
}
