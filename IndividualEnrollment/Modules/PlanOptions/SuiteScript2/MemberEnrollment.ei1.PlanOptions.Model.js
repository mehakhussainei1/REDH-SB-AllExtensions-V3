/**
 * @NApiVersion 2.x
 * @NModuleScope TargetAccount
 */

define(['N/search', 'N/runtime'], function (search, runtime) {

    "use strict";

    var PlanOptionsModel = {

        get: function (request) {

            var age = parseInt(request.parameters.userAge, 10);
            var userId = request.parameters.userInternalId || runtime.getCurrentUser().id;
            var brokerId = request.parameters.broker;

            var dependentSearch = search.create({
                type: search.Type.CUSTOMER,
                filters: [
                    ["parent", "anyof", userId],
                    "AND",
                    ["internalid", "noneof", userId]
                ],
                columns: [
                    "firstname",
                    "lastname",
                    "custentity_ei1_dependent_relationship"
                ]
            });

            var results = dependentSearch.run().getRange({
                start: 0,
                end: 20
            });

            var dependents = [];

            for (var i = 0; i < results.length; i++) {

                dependents.push({
                    name:
                        results[i].getValue('firstname') +
                        " " +
                        results[i].getValue('lastname'),
                    relationship: results[i].getValue('custentity_ei1_dependent_relationship')
                });

            }

            vendorName = "";
            if (brokerId) {
                try {
                    var vendorLookup = search.lookupFields({
                        type: 'vendor',
                        id: brokerId,
                        columns: ['entityid']
                    });

                    if (vendorLookup && vendorLookup.entityid) {
                        vendorName = vendorLookup.entityid;
                    }
                } catch (e) {
                    // Optional: log error if needed
                }
            }

            return {
                dependents: dependents,
                ageBand: getAgeBand(age),
                coverageTier: getCoverageTier(dependents),
                vendorid: brokerId || null,
                vendorname: vendorName
            };

        }

    };

    function getAgeBand(age) {

        if (age <= 44) return "18-44";
        if (age <= 59) return "45-59";
        return "60-64";

    }

    function getCoverageTier(dependents) {

        var hasSpouse = false;
        var hasChild = false;

        dependents.forEach(function (d) {

            if (d.relationship === "1") hasSpouse = true;
            if (d.relationship === "2") hasChild = true;

        });

        if (hasSpouse && hasChild) return "PF";
        if (hasSpouse) return "PS";
        if (hasChild) return "PC";

        return "PM";

    }

    return PlanOptionsModel;

});
