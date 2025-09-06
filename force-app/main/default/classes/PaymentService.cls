public with sharing class PaymentService {
    public static void createPayment(Id reservationId, Decimal amount) {
        Payment__c pay = new Payment__c(
            Reservation__c = reservationId,
            Amount__c = amount,
            Status__c = 'Pending'
        );
        insert pay;
    }
}
