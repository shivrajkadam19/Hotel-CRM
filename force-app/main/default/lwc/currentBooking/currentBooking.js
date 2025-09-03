// force-app/main/default/lwc/currentBooking/currentBooking.js
import { LightningElement, api } from 'lwc';

export default class CurrentBooking extends LightningElement {
    @api currentBooking;
    @api overrideStatus;

    get hasCurrentBooking() {
        return !!this.currentBooking;
    }

    get effectiveStatus() {
        return this.overrideStatus || this.currentBooking?.status || 'Completed';
    }

    get statusVariant() {
        return this.effectiveStatus === 'Cancelled' ? 'error' :
               this.effectiveStatus === 'Completed' ? 'inverse' : 'brand';
    }

    get isCancelled() {
        return this.effectiveStatus === 'Cancelled';
    }

    get cancelButtonLabel() {
        return this.isCancelled ? 'Cancelled' : 'Cancel';
    }

    handleCancel() {
        this.dispatchEvent(new CustomEvent('cancel'));
    }

    handleModify() {
        this.dispatchEvent(new CustomEvent('modify'));
    }

    handleNewBooking() {
        this.dispatchEvent(new CustomEvent('newbooking'));
    }
}