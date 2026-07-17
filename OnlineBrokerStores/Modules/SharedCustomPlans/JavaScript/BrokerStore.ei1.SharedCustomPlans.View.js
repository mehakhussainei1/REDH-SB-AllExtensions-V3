define('BrokerStore.ei1.SharedCustomPlans.View', [
    'PageType.Base.View',
    'brokerstore_shared_custom_plans_view.tpl',
    'BrokerStore.ei1.UniqueLandingPages.ReefHealth.Model',
    'SC.Configuration',
    'jQuery',
    'Backbone'
], function (
    PageTypeBaseView,
    brokerstore_shared_custom_plans_view_tpl,
    BrokerValidationModal,
    configuration,
    jQuery,
    Backbone
) {
    'use strict';

    return PageTypeBaseView.PageTypeBaseView.extend({

        template: brokerstore_shared_custom_plans_view_tpl,

        initialize: function (options) {
            this.options = options;
            this.cachedData = {};
            this.brokerId = sessionStorage.getItem('broker_id');
            this.uniqueIdentifier = sessionStorage.getItem('unique_identifier');
            this.model = new BrokerValidationModal();
            this.model.fetch({ data: { internalid: this.brokerId } })
                .then(function (response) {
                    if (!response.success || !response.hasBrokerStore) {
                        Backbone.history.navigate('page-not-found', { trigger: true });
                        deferred.reject();
                        return;
                    }
                });

            // Default values
            this.selectedAge = "18-44";
            this.selectedCoverage = "PM";

            // var brokerMapping = {
            //     "311010": "674 indipop",
            //     "311516": "927 Reign Health & Wealth Management",
            //     "310500": "419 Bob Sorock 4 Health Insurance"
            // };
            var secondaryBrokers = configuration.get('brokersConfig.secondaryBrokerList', []);
            console.log("secondaryBrokers", secondaryBrokers);

            // Broker mappping
            if (this.uniqueIdentifier === "secondary") {
                var self = this;
                // Check in configuration that broker id exist
                var matchedBroker = secondaryBrokers.filter(function (broker) {
                    return broker.brokerId === self.brokerId;
                })[0]; // pick the first match

                // if match set the name
                this.currentBrokerName = matchedBroker ? matchedBroker.brokerName : "";

                if (!this.currentBrokerName) {
                    Backbone.history.navigate('page-not-found', { trigger: true });
                    return;
                }
            } else if (this.uniqueIdentifier === "primary") {
                if (this.brokerId == 311010) {
                    window.location.href = '/sca-dev-2024-2-0/checkout.ssp?is=login&login=T&origin=home&origin_hash=add-member#login-register';
                }
                this.currentBrokerName = "";
            } else {
                Backbone.history.navigate('page-not-found', { trigger: true });
                return;
            }
        },

        beforeShowContent: function () {
            var self = this;
            var deferred = jQuery.Deferred();
            sessionStorage.setItem('broker_id', this.brokerId);

        if (self.uniqueIdentifier === "primary") {
                        // Agar primary hai toh dono categories ko EKSATH (parallel) fetch karein
                        var req2025 = self.fetchItemDetails("Standard Plans 2025");
                        var req2026 = self.fetchItemDetails("Standard Plans 2026");

                        // jQuery.when dono APIs ke complete hone ka wait karta hai
                        jQuery.when(req2025, req2026)
                            .done(function (res2025, res2026) {
                                // Data ko cache mein save kar liya
                                self.cachedData["Standard Plans 2025"] = res2025[0];
                                self.cachedData["Standard Plans 2026"] = res2026[0];
                                
                                self.setInitialCategoryAndRender();
                                deferred.resolve();
                            })
                            .fail(function () {
                                console.error('Error fetching categories');
                                self.itemsData = { items: [] };
                                deferred.resolve();
                            });
                    } else {
                        // Secondary ke liye sirf ek hi category aayegi
                        var cat = "High IMR Plans";
                        self.fetchItemDetails(cat)
                            .done(function (data) {
                                self.cachedData[cat] = data;
                                self.setInitialCategoryAndRender();
                                deferred.resolve();
                            });
                    }

            return deferred;
        },

        // Naya Helper Function: Data load hone ke baad initial rendering ke liye
        setInitialCategoryAndRender: function () {
            var savedDate = sessionStorage.getItem('effective_date_selected') || "";
            var isNewPricingDate = savedDate.startsWith('10/') || savedDate.startsWith('11/') || savedDate.startsWith('12/');

            var category = "";
            if (this.uniqueIdentifier === "primary") {
                category = isNewPricingDate ? "Standard Plans 2026" : "Standard Plans 2025";
            } else {
                category = "High IMR Plans";
            }

            this.currentLoadedCategory = category;
            
            // Cache mein se data nikal kar rendering engine ko diya
            this.itemsData = this.cachedData[category] || { items: [] };
            this.itemsDatarender(this.selectedAge, this.selectedCoverage);
        },

        fetchItemDetails: function (category) {
            var apiUrl = '/api/items?fieldset=details&commercecategoryname=' + encodeURIComponent(category);
            return jQuery.get(apiUrl);
        },

        getEvents: function () {
            return {
                'change #ageRangeSelect': 'getdetails',
                'change #coverageSelect': 'getdetails',
                'change #effectiveDateSelect': 'handleDateChange',
            };
        },

        handleDateChange: function () {
            // Teeno dropdowns ki values fetch karein
            this.selectedAge = jQuery('#ageRangeSelect').val();
            this.selectedCoverage = jQuery('#coverageSelect').val();
            var selectedDate = jQuery('#effectiveDateSelect').val();

            sessionStorage.setItem('effective_date_selected', selectedDate);

            // Check karein konsi category banegi
            var isNewPricingDate = selectedDate.startsWith('10/') || selectedDate.startsWith('11/') || selectedDate.startsWith('12/');
            var targetCategory = (this.uniqueIdentifier === "primary") 
                ? (isNewPricingDate ? "Standard Plans 2026" : "Standard Plans 2025") 
                : "High IMR Plans";

            // Agar category same hai toh wapas render karo aur khatam karo
            if (this.currentLoadedCategory === targetCategory) {
                this.getdetails();
                return;
            }

            // INSTANT SWAP: Koi API call nahi! Sirf cache se naya data uthao
            this.currentLoadedCategory = targetCategory;
            this.itemsData = this.cachedData[targetCategory] || { items: [] };
            this.getdetails();
        },

        getdetails: function () {
            // Fetch value from dropdown
            this.selectedAge = jQuery('#ageRangeSelect').val();
            this.selectedCoverage = jQuery('#coverageSelect').val();
            var selectedDate = sessionStorage.getItem('effective_date_selected'); // Get saved date

            // Filtering
            this.itemsDatarender(this.selectedAge, this.selectedCoverage);
            this.render();

            // values reset after rendering
            jQuery('#ageRangeSelect').val(this.selectedAge);
            jQuery('#coverageSelect').val(this.selectedCoverage);
            if (selectedDate) {
                jQuery('#effectiveDateSelect').val(selectedDate);
            }
        },

        itemsDatarender: function (ageRange, coverage) {
            var self = this;
            if (this.itemsData && this.itemsData.items) {

                this.matchedItems = this.itemsData.items.filter(function (item) {
                    var isBasicMatch = item.custitem_ei1_age_band === ageRange &&
                        item.custitem_ei1_fam_tier_comp_code === coverage;

                    // If secondary then check broker name
                    if (self.uniqueIdentifier === 'secondary') {
                        var brokers = item.custitem_ei1_broker || "";
                        var isBrokerMatch = brokers.toLowerCase().indexOf(self.currentBrokerName.toLowerCase()) !== -1;
                        return isBasicMatch && isBrokerMatch;
                    }

                    return isBasicMatch;
                });

                this.matchedItems.sort(function (a, b) {
                    return parseFloat(a.pricelevel5) - parseFloat(b.pricelevel5);
                });
            }
        },

        getContext: function () {
            return {
                matchedItems: this.matchedItems,
                selectedAge: this.selectedAge,
                selectedCoverage: this.selectedCoverage
            };
        }
    });
});
