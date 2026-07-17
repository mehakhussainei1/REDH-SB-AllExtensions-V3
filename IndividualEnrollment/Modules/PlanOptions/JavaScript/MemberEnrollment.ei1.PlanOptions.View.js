define("MemberEnrollment.ei1.PlanOptions.View", [
  "PageType.Base.View",
  "PlanOptions.tpl",
  "MembershipPlans.tpl",
  "MemberEnrollment.ei1.PlanOptions.Model",
  "Utils",
  "jQuery"
], function (
  PageTypeBaseView,
  PlanOptions_tpl,
  MembershipPlans_tpl,
  PlanOptionsModel,
  Utils,
  jQuery
) {
  "use strict";

  return PageTypeBaseView.PageTypeBaseView.extend({

    // template: PlanOptions_tpl,

    initialize: function initialize() {
      var ui = sessionStorage.getItem('unique_identifier');
      this.isRedirectRx = (ui === "redirectrx");
      /**
       * this.model: Instance of the PlanOptionsModel to handle backend SuiteScript communication.
       * this.allItems: Local storage for the raw list of items fetched from the Items API.
       */
      this.model = new PlanOptionsModel();
      this.allItems = [];
      this.selectedDate = "";
      this.currentCategory = ""; // Tracks the currently loaded API category
      this.selectedFamilyTier = sessionStorage.getItem('selected_family_tier') || "1";
      console.log("View Initialized.");


      if (this.isRedirectRx) {
        this.template = MembershipPlans_tpl;
        console.log("redirectrx found in session. Using MembershipPlans_tpl.");
      } else {
        // Normal flow
        this.template = PlanOptions_tpl;
        console.log("Normal View Initialized.");
      }

    },


    getEvents: function () {
      var events = {
        'change #effectiveDateSelectInternal': 'handleDateChange'
      };

      // toggle for only redirectrx
      if (this.isRedirectRx) {
        events['change #annualBillingToggle'] = 'handleBillingToggle';
        // To handle people dropdown change
        events['change .people-select'] = 'handlePeopleChange';
      }

      return events;
    },

    handleBillingToggle: function (e) {
      var isAnnual = jQuery(e.currentTarget).is(':checked');
      // save state in session storage
      sessionStorage.setItem('is_annual_billing', isAnnual ? 'true' : 'false');
      console.log("[EVENT] Billing cycle changed to:", isAnnual ? "Annual" : "Monthly");

      // rerender page to show the new price
      this.render();
    },

    // To handle people dropdown change
    handlePeopleChange: function (e) {
      var val = jQuery(e.currentTarget).val();
      sessionStorage.setItem('selected_family_tier', val);
      this.selectedFamilyTier = val;
      console.log("[EVENT] People count changed to:", val);

      this.render();
    },

    // Efficiently determines the target category ---
    getTargetCategory: function (dateStr) {
      if (this.uniqueidentifier !== "primary") {
        return "/" + this.uniqueidentifier;
      }
      var isNewPricing = dateStr.startsWith('10/') || dateStr.startsWith('11/') || dateStr.startsWith('12/');
      return isNewPricing ? "Standard Plans 2026" : "Standard Plans 2025";
    },

    handleDateChange: function (e) {
      var selectedDate = jQuery(e.currentTarget).val();
      sessionStorage.setItem('effective_date_selected', selectedDate);
      this.selectedDate = selectedDate;

      console.log("[EVENT] Date Changed to:", selectedDate, "-> Re-rendering UI instantly.");

      this.render();
    },

    beforeShowContent: function () {
      var self = this;

      if (this.isRedirectRx) {
        console.log("Fetching Membership Plans for redirectrx");
        var url = "/api/items?fieldset=details&commercecategoryurl=/redirect";

        return jQuery.get(url).then(function (data) {
          self.allItems = (data && data.items) ? data.items : [];
        }).catch(function (err) {
          console.error("Error fetching membership plans:", err);
        });
      }
      var container = this.options.container;
      var userProfile = container.getComponent("UserProfile");
      var cart = container.getComponent("Cart");

      console.log("[LOAD] beforeShowContent started.");

      if (cart) {
        cart.getLines().then(function (lines) {
          for (var i = 0; i < lines.length; i++) {
            cart.removeLine({
              line_id: lines[i].internalid
            });
          }
        });
      }

      var savedDate = sessionStorage.getItem('effective_date_selected');

      if (savedDate) {
        this.selectedDate = savedDate;
        console.log("[LOAD] Date found in session:", this.selectedDate);
      } else {
        var today = new Date();
        var nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
        var m = nextMonth.getMonth() + 1;
        this.selectedDate = (m < 10 ? '0' + m : m) + "/01/" + nextMonth.getFullYear();
        sessionStorage.setItem('effective_date_selected', this.selectedDate);
        console.log("[LOAD] No date in session. Defaulting to:", this.selectedDate);
      }


      // 3. SET IDENTIFIERS
      this.broker = sessionStorage.getItem("broker_id");
      var ui = sessionStorage.getItem("unique_identifier");
      this.uniqueidentifier = (ui === 'primary' || ui === 'secondary' || ui === 'tertiary') ? ui : 'primary';
      console.log("[LOAD] Identifier set to:", this.uniqueidentifier);

      return userProfile.getUserProfile()
        .then(function (user) {
          /**
           * self.userInternalId: The NetSuite internal ID of the logged-in user.
           * dobField: The specific custom field object from NetSuite containing the user's Date of Birth.
           */
          self.userInternalId = user.internalid;

          // Extract the DOB field from the user's profile custom fields
          var dobField = user.customfields.find(function (field) {
            return field.id === "custentity_dob";
          });

          if (!dobField || !dobField.value) {
            console.error("DOB not found");
            return;
          }

          // Calculate age by comparing DOB year with current year and adjusting for the current month/day
          var dob = new Date(dobField.value);
          var today = new Date();
          self.userAge = today.getFullYear() - dob.getFullYear();

          var monthDiff = today.getMonth() - dob.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
            self.userAge--;
          }

          /**
           * self.broker: Broker ID stored in session storage during the entry flow.
           * self.uniqueidentifier: Category URL fragment (e.g., 'standard-plans') used to target the Items API.
           */
          self.broker = sessionStorage.getItem("broker_id");
          self.uniqueidentifier = sessionStorage.getItem("unique_identifier");
          if (self.uniqueidentifier == 'primary' || self.uniqueidentifier == 'secondary' || self.uniqueidentifier == 'tertiary') {
            self.uniqueidentifier = self.uniqueidentifier;
          } else {
            self.uniqueidentifier = 'primary';
          }

          // Step 1: Fetch backend logic (Age Band, Coverage Tier, Dependents) from NetSuite Model
          return self.model.fetch({
            data: {
              userInternalId: self.userInternalId,
              userAge: self.userAge,
              broker: self.broker
            }
          });
        })
        .then(function () {
          if (self.uniqueidentifier === "primary") {
            var url25 = "/api/items?fieldset=details&commercecategoryname=" + encodeURIComponent("Standard Plans 2025");
            var url26 = "/api/items?fieldset=details&commercecategoryname=" + encodeURIComponent("Standard Plans 2026");

            var req25 = jQuery.get(url25);
            var req26 = jQuery.get(url26);

            // Obe time API call for both year plans
            return jQuery.when(req25, req26).then(function (res25, res26) {
              var items25 = (res25[0] && res25[0].items) ? res25[0].items : [];
              var items26 = (res26[0] && res26[0].items) ? res26[0].items : [];

              // in javascript define plan;s year 
              items25.forEach(function (item) { item._pricingYear = "2025"; });
              items26.forEach(function (item) { item._pricingYear = "2026"; });

              // make new array after combining both
              self.allItems = items25.concat(items26);
              self.model.set("allItems", self.allItems);
            });
          }
          else {
            // Secondary/Tertiary as it is
            var url = "/api/items?fieldset=details&commercecategoryurl=/" + self.uniqueidentifier;
            return jQuery.get(url).then(function (data) {
              self.allItems = (data && data.items) ? data.items : [];
              self.model.set("allItems", self.allItems);
            });
          }
        })
        .catch(function (err) {
          console.error("[LOAD] Error fetching pre-fetch items:", err);
        });
    },

    /**
     * fetchItemsFromCategory: Reaches out to the native NetSuite Items API.
     * url: The API endpoint built with fieldsets and category filtering.
     */
    fetchItemsFromCategory: function () {
      var self = this;
      var url = "/api/items?fieldset=details&commercecategoryurl=/" + self.uniqueidentifier;

      return fetch(url)
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Network response was not ok");
          }
          return response.json();
        })
        .then(function (data) {
          return data.items || [];
        })
        .catch(function (error) {
          console.error("Error fetching items:", error);
          return [];
        });
    },

    /**
     * getFilteredItems: Orchestrates the filtering of items.
     * attributes: Data returned from the backend SuiteScript model.
     * vendorNameFromNetsuite / vendorIdFromNetsuite: Variables holding backend-mapped vendor data.
     * ageBand / coverageTier: Criteria used to match plans against the user's calculated profile.
     * brokerId: The ID of the current session broker.
     */
    getFilteredItems: function () {

      // Helper function to safely extract the tier value
      function getFieldValue(field) {
        if (!field) return "";
        if (Array.isArray(field)) return String(field[0]?.internalid || field[0] || "");
        if (typeof field === "object") return String(field.internalid || "");
        return String(field);
      }
      if (this.isRedirectRx) {
        var isAnnual = sessionStorage.getItem('is_annual_billing') === 'true';
        var selectedTier = String(this.selectedFamilyTier);

        var itemsToShow = [];
        var groupedItems = {};

        // GROUPING BY NAME
        this.allItems.forEach(function (item) {
          // using storedisplayname2 to find similar items 
          var groupKey = item.storedisplayname2 ? item.storedisplayname2.trim() : "Plan";

          if (!groupedItems[groupKey]) {
            groupedItems[groupKey] = [];
          }
          groupedItems[groupKey].push(item);
        });

        // 2. FILTERING GROUPS
        Object.keys(groupedItems).forEach(function (key) {
          var group = groupedItems[key];

          if (group.length > 1) {
            // if more than 1 plan of same name 
            // fetch only that plan that matches dropdown value
            var matchedItem = group.find(function (i) {
              return getFieldValue(i.custitem_ei1_fam_tier_comp_code) === selectedTier;
            });

            if (matchedItem) {
              itemsToShow.push(matchedItem);
            } else {
              itemsToShow.push(group[0]); // Fallback
            }
          } else {
            // if single plan
            itemsToShow.push(group[0]);
          }
        });

        // 3. SORTING BY PRICE
        var sortedRedirectRxItems = itemsToShow.sort(function (a, b) {
          var priceA = parseFloat(a.pricelevel5 || 0);
          var priceB = parseFloat(b.pricelevel5 || 0);
          return priceA - priceB;
        });

        // 4. GENERATE DROPDOWN OPTIONS DATA
        var optionsData = [1, 2, 3, 4, 5, 6].map(function (num) {
          return {
            value: num,
            isSelected: String(num) === selectedTier
          };
        });

        return sortedRedirectRxItems.map(function (item) {
          var displayPrice = item.pricelevel5_formatted; // Original NetSuite Price
          if (isAnnual && item.pricelevel5_formatted) {
            var rawPrice = parseFloat(item.pricelevel5_formatted.replace(/[^0-9.]/g, ''));
            if (!isNaN(rawPrice)) {
              var discountedPrice = rawPrice * 0.85; // 15% Off
              displayPrice = "$" + discountedPrice.toFixed(2);
            }
          } 
          return {
            itemid: item.storedisplayname2,
            itemDescription: item.storedescription,
            itemDetailedDesc: _.unescape(item.storedetaileddescription || ""),
            onlinePrice: displayPrice,
            internalid: item.internalid,
            pdfURL: item.custitem_ei1_pdf_url || '',
            isAnnual: isAnnual,
            dropdownOptions: optionsData
          };
        });
      }

      var attributes = this.model.attributes || {};
      var items = this.model.get("allItems") || [];

      var ageBand = String(attributes.ageBand);
      var coverageTier = String(attributes.coverageTier);
      var brokerId = String(this.broker);
      var vendorNameFromNetsuite = String(attributes.vendorname);
      var type = this.uniqueidentifier; // primary / secondary / tertiary

      if (!ageBand || !coverageTier) return [];

      // Determine correct year based on selected date in session
      var isNewPricing = this.selectedDate.startsWith('10/') || this.selectedDate.startsWith('11/') || this.selectedDate.startsWith('12/');
      var targetYear = isNewPricing ? "2026" : "2025";

      function getValue(field) {
        if (!field) return "";

        if (Array.isArray(field)) {
          return String(field[0]?.internalid || field[0] || "");
        }

        if (typeof field === "object") {
          return String(field.internalid || "");
        }

        return String(field);
      }

      function brokerMatch(field) {
        if (!field) return false;

        // multi-select string: "313828 Reef, 311010 Indipop"
        if (typeof field === "string") {
          return field.split(",").some(function (b) {
            return b.trim().startsWith(vendorNameFromNetsuite);
          });
        }

        // array case
        if (Array.isArray(field)) {
          return field.some(function (b) {
            return String(b.internalid || b) === vendorNameFromNetsuite;
          });
        }

        return false;
      }

      var filtered = items.filter(function (item) {

        var age = getValue(item.custitem_ei1_age_band);
        var tier = getValue(item.custitem_ei1_fam_tier_comp_code);
        var vendorField = item.custitem_ei1_broker;

        // STEP 1: age + tier match (always required)
        if (age !== ageBand || tier !== coverageTier) return false;

        // STEP 2: plan type logic
        if (type === "primary") {
          // selected year item if defined
          if (item._pricingYear && item._pricingYear !== targetYear) return false;
          // standard → no vendor
          return !vendorField || vendorField === "" || vendorField === "&nbsp;";
        }

        // reef + custom → match broker
        return brokerMatch(vendorField);
      });

      // STEP 3: sorting
      var isReefBroker = (brokerId === "313828");

      filtered.sort(function (a, b) {

        var nameA = (a.storedisplayname2 || "").toLowerCase();
        var nameB = (b.storedisplayname2 || "").toLowerCase();

        // push Starter to end for reef
        if (isReefBroker) {
          if (nameA === "starter") return 1;
          if (nameB === "starter") return -1;
        }

        return parseFloat(a.pricelevel5 || 0) - parseFloat(b.pricelevel5 || 0);
      });

      // STEP 4: format
      return filtered.map(function (item) {

        var pdfURL = item.custitem_ei1_pdf_url;


        if (brokerId === "311010" && type === "tertiary") {
          pdfURL = item.custitem_ei1_summary_benefits;
        }

        return {
          itemid: item.storedisplayname2,
          itemDescription: item.storedescription,
          itemDetailedDesc: _.unescape(item.storedetaileddescription || ""),
          onlinePrice: item.pricelevel5_formatted,
          internalid: item.internalid,
          pdfURL: pdfURL
        };
      });
    },

    getContext: function () {
      if (this.isRedirectRx) {
        var self = this;
        // Generating options for Handlebars to easily map selected item
        var optionsData = [1, 2, 3, 4, 5, 6].map(function (num) {
          return {
            value: num,
            isSelected: String(num) === String(self.selectedFamilyTier)
          };
        });
        return {
          isRedirectRx: this.isRedirectRx,
          isAnnual: sessionStorage.getItem('is_annual_billing') === 'true',
          dropdownOptions: optionsData,
          dependents: [],
          data: {
            items: this.getFilteredItems()
          }
        };
      }
      /**
       * filteredItems: The final list of plans to be rendered on the UI.
       * Return object: structured for the Handlebars template context (data.items).
       */
      var attributes = this.model.attributes || {};
      var filteredItems = this.getFilteredItems();

      return {
        dependents: attributes.dependents || [],
        data: {
          items: filteredItems
        },
      };
    }

  });
});
