define('BrokerStore.ei1.UniqueLandingPages.RouterWrapper.View', [
    'PageType.Base.View',
    'BrokerStore.ei1.UniqueLandingPages.View',
    'BrokerStore.ei1.SharedCustomPlans.View',
    'Backbone',
    'jQuery'
], function (
    PageTypeBaseView,
    LandingPageView,
    SharedCustomPlansView,
    Backbone,
    jQuery
) {
    'use strict';

    return Backbone.View.extend({

        initialize: function (options) {
            this.options = options;
            this.brokerId = options.routerArguments[0];
            this.uniqueIdentifier = options.routerArguments[1];

        },

        beforeShowContent: function () {

            this.brokerId = this.options.routerArguments[0];
            this.uniqueIdentifier = this.options.routerArguments[1];
            var reefID = "313828";
            // var indipopID = this.options.indipopID;
            // var reignID = this.options.reignID;
            // var bobID = this.options.bobID;

            if (!this.brokerId) {
                Backbone.history.navigate('page-not-found', { trigger: true });
                return jQuery.Deferred().reject();
            }

            sessionStorage.setItem('broker_id', this.brokerId);
            sessionStorage.setItem('unique_identifier', this.uniqueIdentifier)

            // reef plans
            if (this.uniqueIdentifier === 'tertiary') {
                this.activeView = new LandingPageView(this.options);

            }

            // custom plans (for any broker)
            else if ((this.uniqueIdentifier === 'secondary' || this.uniqueIdentifier === 'primary') && this.brokerId !== reefID) {
                this.activeView = new SharedCustomPlansView(this.options);

                // if (this.brokerId === indipopID) {
                //     this.activeView = new SharedCustomPlansView(this.options);
                // }
                // else if (this.brokerId === reignID) {
                //     this.activeView = new SharedCustomPlansView(this.options);
                // }
                // else if (this.brokerId === bobID) {
                //     this.activeView = new SharedCustomPlansView(this.options);
                // }
                // else {
                //     Backbone.history.navigate('page-not-found', { trigger: true });
                //     return jQuery.Deferred().reject();
                // }

            }
            // standard plans (for any broker)
            // else if (this.uniqueIdentifier === 'primary' && this.brokerId !== reefID) {
            //     this.activeView = new StandardPlansPageView(this.options);
            // }

            else {

                Backbone.history.navigate('page-not-found', { trigger: true });
                return jQuery.Deferred().reject();

            }

            this.template = this.activeView.template;

            return this.activeView.beforeShowContent
                ? this.activeView.beforeShowContent()
                : jQuery.Deferred().resolve();
        },

        render: function () {
            if (this.activeView) {
                this.activeView.render();
                this.$el.html(this.activeView.$el);
            }
        }
    });
});
