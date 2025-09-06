public with sharing class ServiceRequestService {
    // Customer (Guest) creates request
    // public static Id createServiceRequest(Id reservationId, Id roomId, String requestType, String description) {
    //     Contact currentContact = UserSessionUtil.getCurrentContact();

    //     Service_Request__c req = new Service_Request__c(
    //         Reservation__c = reservationId,
    //         Room__c = roomId,
    //         Request_Type__c = requestType,
    //         Description__c = description,
    //         Status__c = 'Pending',
    //         Guest__c = currentContact.Id
    //     );
    //     insert req;
    //     return req.Id;
    // }

    // Guest's personal requests
    // public static List<Service_Request__c> getServiceRequestsForUser() {
    //     Contact currentContact = UserSessionUtil.getCurrentContact();
    //     return [
    //         SELECT Id, Name, Request_Type__c, Description__c, Status__c, CreatedDate,
    //                Reservation__c, Room__c
    //         FROM Service_Request__c
    //         WHERE Guest__c = :currentContact.Id
    //         ORDER BY CreatedDate DESC
    //     ];
    // }

    // Staff fetches all open requests
    // public static List<Service_Request__c> getOpenRequestsForStaff() {
    //     return [
    //         SELECT Id, Name, Request_Type__c, Description__c, Status__c, CreatedDate,
    //                Requested_By__r.Name, Reservation__c, Room__c
    //         FROM Service_Request__c
    //         WHERE Status__c = 'Pending'
    //         ORDER BY CreatedDate ASC
    //     ];
    // }

    // Staff accepts request
    // public static void acceptServiceRequest(Id requestId) {
    //     User currentUser = [SELECT Id FROM User WHERE Id = :UserInfo.getUserId() LIMIT 1];

    //     Service_Request__c req = [
    //         SELECT Id, Status__c 
    //         FROM Service_Request__c 
    //         WHERE Id = :requestId
    //         LIMIT 1
    //     ];

    //     if (req.Status__c == 'Accepted' || req.Status__c == 'Completed') {
    //         throw new AuraHandledException('This service request is already processed.');
    //     }

    //     req.Status__c = 'Accepted';
    //     req.Assigned_To__c = currentUser.Id;
    //     update req;
    // }

    // Staff marks request as completed
    // public static void completeServiceRequest(Id requestId) {
    //     Service_Request__c req = [
    //         SELECT Id, Status__c 
    //         FROM Service_Request__c 
    //         WHERE Id = :requestId
    //         LIMIT 1
    //     ];

    //     if (req.Status__c != 'Accepted') {
    //         throw new AuraHandledException('Only accepted requests can be marked as completed.');
    //     }

    //     req.Status__c = 'Completed';
    //     update req;
    // }

    public static Integer getOpenRequestsCount() {
        try {
            Integer results = [
                SELECT COUNT()
                FROM Service_Request__c
                WHERE Status__c IN ('In Progress','Open')
                AND Guest__c = :UserSessionUtil.getCurrentContact().Id 
            ];
            return results;
        } catch (Exception e) {
            System.debug('Error in getOpenRequestsCount: ' + e.getMessage());
            return 0;
        }
    }

    public static Integer getClosedRequestsCount() {
        try {
            Integer results = [
                SELECT COUNT()
                FROM Service_Request__c
                WHERE Status__c IN ('Completed','Cancelled')
                AND Guest__c = :UserSessionUtil.getCurrentContact().Id
            ];
            return results;
        } catch (Exception e) {
            System.debug('Error in getClosedRequestsCount: ' + e.getMessage());
            return 0;
        }
    }

    public static List<Service_Request__c> getRequestsforReservation(Id reservationId) {
        if (reservationId == null || String.isBlank(String.valueOf(reservationId))) {
            throw new AuraHandledException('Reservation Id cannot be null or empty.');
        }

        try {
            List<Service_Request__c> requests = [
                SELECT Id, Name, Request_Type__c, Description__c, Status__c,
                    Requested_Date__c, Room__r.Name
                FROM Service_Request__c
                WHERE Reservation__c = :reservationId
                ORDER BY Requested_Date__c DESC

            ];
            System.debug('Fetched service requests: ' + requests);
            return requests;
        } catch (Exception e) {
            System.debug('Error in getRequestsforReservation: ' + e.getMessage());
            return new List<Service_Request__c>();
        }
    }

}
