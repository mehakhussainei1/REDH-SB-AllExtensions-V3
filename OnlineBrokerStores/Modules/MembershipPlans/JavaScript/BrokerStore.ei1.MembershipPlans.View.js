define('BrokerStore.ei1.MembershipPlans.View', [
    'PageType.Base.View',
    'brokerstore_membershipplans.tpl',
], function (
    PageTypeBaseView,
    brokerstore_membershipplans_tpl,
    
) {
    'use strict';

    return PageTypeBaseView.PageTypeBaseView.extend({
        template: brokerstore_membershipplans_tpl,

        initialize: function () {

           sessionStorage.setItem('unique_identifier', 'redirectrx');
            console.log("Identifier saved as: redirectrx");
            
            window.location.href = '/sca-dev-2024-2-0/checkout.ssp?is=login&login=T&origin=home&origin_hash=plan-options#login-register';

        },

        // getContext: function getContext() {
        //     return {
        //         message: 'Hello World!'
        //     }
        // }
    })

});
