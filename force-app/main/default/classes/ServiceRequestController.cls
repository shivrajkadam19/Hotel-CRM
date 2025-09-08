public with sharing class ServiceRequestController {
    // @AuraEnabled
    // public static Id createServiceRequest(Id reservationId, Id roomId, String requestType, String description) {
    //     return ServiceRequestService.createServiceRequest(reservationId, roomId, requestType, description);
    // }

    // @AuraEnabled(cacheable=true)
    // public static List<Service_Request__c> getMyServiceRequests() {
    //     return ServiceRequestService.getServiceRequestsForUser();
    // }

    // @AuraEnabled
    // public static void acceptServiceRequest(Id requestId) {
    //     ServiceRequestService.acceptServiceRequest(requestId);
    // }

    @AuraEnabled(cacheable=true)
    public static Integer getOpenRequestsCount(){
        return ServiceRequestService.getOpenRequestsCount();
    }

    @AuraEnabled(cacheable=true)
    public static Integer getClosedRequestsCount(){
        return ServiceRequestService.getClosedRequestsCount();
    }

    @AuraEnabled(cacheable=true)
    public static List<Service_Request__c> getRequestsforReservation(Id reservationId){
        return ServiceRequestService.getRequestsforReservation(reservationId);
    }

    @AuraEnabled(cacheable=true)
    public static List<Service_Request__c> getServiceRequestsForUser(){
        return ServiceRequestService.getServiceRequestsForUser();
    }
}
