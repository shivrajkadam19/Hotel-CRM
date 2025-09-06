public with sharing class StaffController {
    @AuraEnabled(cacheable=true)
    public static List<Service_Request__c> getOpenRequests() {
        return ServiceRequestStaffService.getOpenRequestsForStaff();
    }

    @AuraEnabled
    public static void acceptRequest(Id requestId) {
        ServiceRequestStaffService.acceptServiceRequest(requestId);
    }

    @AuraEnabled
    public static void completeRequest(Id requestId) {
        ServiceRequestStaffService.completeServiceRequest(requestId);
    }
}