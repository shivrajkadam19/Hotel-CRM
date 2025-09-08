import { api, track } from 'lwc';
import LightningModal from 'lightning/modal';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class NewBookingModal extends LightningModal {
    contactName = 'John Doe';
    checkInDate = '2025-09-12T14:00';
    checkOutDate = '2025-09-14T11:00';
    nights = 2;
    guests = 2;
    advancePayment = 5000;

    @track selectedRoomType = '';

    @track rooms = [
        { id: '101', name: 'Room 101 | Deluxe', type: 'Deluxe', price: '₹ 3,000/night', capacity: 2, amenities: 'WiFi, AC, TV', checked: true },
        { id: '102', name: 'Room 102 | Suite', type: 'Suite', price: '₹ 5,000/night', capacity: 4, amenities: 'WiFi, AC, TV, Mini-Bar', checked: false },
        { id: '103', name: 'Room 103 | Single', type: 'Single', price: '₹ 2,000/night', capacity: 1, amenities: 'Fan, Shared Bath', checked: false },
        { id: '104', name: 'Room 104 | Deluxe', type: 'Deluxe', price: '₹ 3,200/night', capacity: 2, amenities: 'WiFi, AC, TV', checked: false },
        { id: '105', name: 'Room 105 | Suite', type: 'Suite', price: '₹ 5,500/night', capacity: 5, amenities: 'WiFi, AC, TV, Mini-Bar, Balcony', checked: false },
        { id: '106', name: 'Room 106 | Single', type: 'Single', price: '₹ 1,800/night', capacity: 1, amenities: 'Fan, Shared Bath', checked: false }
    ];

    get roomTypeOptions() {
        return [
            { label: 'All', value: '' },
            { label: 'Deluxe', value: 'Deluxe' },
            { label: 'Suite', value: 'Suite' },
            { label: 'Single', value: 'Single' }
        ];
    }

    get filteredRooms() {
        if (!this.selectedRoomType) {
            return this.rooms;
        }
        return this.rooms.filter(room => room.type === this.selectedRoomType);
    }

    // 🟢 Handle filter change
    handleRoomTypeFilterChange(event) {
        this.selectedRoomType = event.detail.value;
    }

    // 🟢 Handle room selection toggle
    handleRoomToggle(event) {
        const roomId = event.target.dataset.id;
        this.rooms = this.rooms.map(room =>
            room.id === roomId ? { ...room, checked: event.target.checked } : room
        );
    }

    // 🟢 Handle guests input
    handleGuestsChange(event) {
        this.guests = parseInt(event.target.value, 10) || 0;
    }

    // 🟢 Handle check-in & check-out date change → auto-calc nights
    handleDateChange(event) {
        if (event.target.label === 'Check-In Date') {
            this.checkInDate = event.target.value;
        } else if (event.target.label === 'Check-Out Date') {
            this.checkOutDate = event.target.value;
        }

        if (this.checkInDate && this.checkOutDate) {
            const inDate = new Date(this.checkInDate);
            const outDate = new Date(this.checkOutDate);
            const diff = (outDate - inDate) / (1000 * 60 * 60 * 24);
            this.nights = diff > 0 ? diff : 1;
        }
    }

    // 🟢 Compute total price dynamically
    get totalPrice() {
        const selectedRooms = this.rooms.filter(r => r.checked);
        return selectedRooms.reduce((sum, r) => {
            const price = parseInt(r.price.replace(/\D/g, ''), 10) || 0;
            return sum + price * this.nights;
        }, 0);
    }

    // 🟢 Clear form
    handleClear() {
        this.rooms = this.rooms.map(r => ({ ...r, checked: false }));
        this.guests = 0;
        this.advancePayment = 0;
        this.selectedRoomType = '';
    }

    // 🟢 Validate booking
    validateBooking() {
        const selectedRooms = this.rooms.filter(r => r.checked);
        if (selectedRooms.length === 0) {
            this.showToast('Error', 'Please select at least one room.', 'error');
            return false;
        }
        const totalCapacity = selectedRooms.reduce((sum, r) => sum + r.capacity, 0);
        if (this.guests > totalCapacity) {
            this.showToast('Error', `Guests exceed total capacity (${totalCapacity}).`, 'error');
            return false;
        }
        return true;
    }

    // 🟢 Submit booking
    @api handleBook() {
        if (this.validateBooking()) {
            this.showToast('Success', 'Booking created successfully!', 'success');
            this.close({ 
                rooms: this.rooms.filter(r => r.checked), 
                guests: this.guests, 
                totalPrice: this.totalPrice 
            });
        }
    }

    // 🟢 Show toast
    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}
