public with sharing class BookingControllerManager {
    @AuraEnabled
    public static Id confirmBooking(Id reservationId) {
        return BookingService.confirmBooking(reservationId);
    }

    @AuraEnabled
    public static Id rejectBooking(Id reservationId,String cancellationReason) {
        return BookingService.rejectBooking(reservationId,cancellationReason);
    }

     @AuraEnabled(cacheable=true)
    public static List<Reservation__c> getPendingBookings(){
        return BookingService.getPendingBookings();
    }
}
