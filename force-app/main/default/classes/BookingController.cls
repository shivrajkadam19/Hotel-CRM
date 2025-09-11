public with sharing class BookingController {
    @AuraEnabled
    public static Id createBooking(
        DateTime checkInDate, 
        DateTime checkOutDate,
        Integer numberOfGuests
    ) {
        return BookingService.createBooking(checkInDate, checkOutDate, numberOfGuests);
    }

    @AuraEnabled(cacheable=true)
    public static List<Reservation__c> getBookings() {
        return BookingService.getBookingsForUser();
    }

    @AuraEnabled
    public static void cancelBooking(Id reservationId,String cancellationReason) {
        BookingService.cancelBooking(reservationId,cancellationReason);
    }

    @AuraEnabled(cacheable=true)
    public static Integer getPastBookingCount(){
        return BookingService.getPastBookingCount();
    }

    @AuraEnabled(cacheable=true)
    public static Integer getUpcommingBookingCount(){
        return BookingService.getUpcommingBookingCount();
    }

    @AuraEnabled(cacheable=true)
    public static List<Reservation_Line_Item__c> getRoomsForReservation(Id reservationId) {
        return BookingService.getRoomsForReservation(reservationId);
    }
    
    @AuraEnabled(cacheable=true)
    public static Reservation__c getBookingById(Id reservationId){
        return BookingService.getBookingById(reservationId);
    }
}
