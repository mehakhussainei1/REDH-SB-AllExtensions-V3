define("MemberEnrollment.ei1.PlanOptions.Main", [
  "Handlebars",
  "MemberEnrollment.ei1.PlanOptions.View"
], function (Handlebars, PlanOptionsView) {
  "use strict";

  return {
    mountToApp: function (container) {
      coverageTypeHelper();
      var PageType = container.getComponent("PageType");
      var layout = container.getComponent('Layout');
      var cart = container.getComponent('Cart');
      var environment = container.getComponent('Environment');
      var checkoutURL = environment.getSiteSetting().touchpoints.checkout;

      var reviewPage = '/review-plans/';

      cart.on("beforeAddLine", function () {
        return cart.getLines().then(function (lines) {
          if (lines.length > 0) {
            return Promise.reject("Only one item allowed in cart.");
          }
          return Promise.resolve();
        });
      });

      if (PageType) {
        PageType.registerPageType({
          name: "PlanOptions",
          routes: ["plan-options"],
          view: PlanOptionsView,
          defaultTemplate: {
            name: "PlanOptions.tpl",
            displayName: "Plan Options",
          },
          options: {
            container: container,
          },
        });
      }

      layout.addToViewEventsDefinition(
        'MemberEnrollment.ei1.PlanOptions.View',
        'click [data-action="sidebar-toggle-icon-clickable"]',
        function (event) {
          var $target = jQuery(event.currentTarget);
          var internalid = $target.data("internal-id");

          if (!internalid) {
            console.error("[ERROR] Internal ID not found on clicked element!");
            return;
          }

          var ui = sessionStorage.getItem('unique_identifier');
          var isRedirectRx = false;
          if (ui && ui.trim().toLowerCase() === "redirectrx") {
            isRedirectRx = true;
          } else if (sessionStorage.getItem('redirectrx')) {
            isRedirectRx = true;
          }
          var isAnnual = sessionStorage.getItem('is_annual_billing') === 'true';

          cart.getLines().then(function (lines) {

            if (isRedirectRx) {

              // first check the prev present promotion and remove it using id
              cart.getPromotions().then(function (promotions) {
                var removePromoPromises = [];
                if (promotions && promotions.length > 0) {
                  promotions.forEach(function (promo) {
                   
                    removePromoPromises.push(cart.removePromotion({
                      promocode_internalid: promo.internalid
                    }));
                  });
                }
                return Promise.all(removePromoPromises);

              }).catch(function () {
                
                return Promise.resolve();

              }).then(function () {

                // Step-by-Step extract old items
                function clearCartSafely(linesArray) {
                  if (linesArray.length === 0) {
                    return Promise.resolve();
                  }
                  var itemToRemove = linesArray.pop();

                  return cart.removeLine({ line_id: itemToRemove.internalid }).then(function () {
                    return clearCartSafely(linesArray);
                  });
                }

                return clearCartSafely(lines.slice());

              }).then(function () {

                // add new plan
                return cart.addLine({
                  line: {
                    quantity: 1,
                    item: { internalid: internalid }
                  }
                });

              }).then(function () {

                // if annual so add freshly promotion
                if (isAnnual) {
                  return cart.addPromotion({
                    promocode: "Fif15"
                  });
                } else {
                  return Promise.resolve();
                }

              }).then(function () {
                if (isRedirectRx) {
                  window.location.href = checkoutURL;
                } else {
                  window.location.href = reviewPage + internalid;
                }
              }).catch(function (error) {
                console.error("[ERROR] RedirectRx Flow Failed at some step:", error);
                if (error && error.responseText) {
                  console.error("[ERROR] NetSuite Response Details:", error.responseText);
                }
              });
            }
            else {
              if (lines.length > 0) {
                alert("You are not allowed to order more than 1 item");
                return false;
              }
              else {
                cart.addLine({
                  line: {
                    quantity: 1,
                    item: {
                      internalid: internalid,
                    }
                  }
                }).then(function () {
                  if (isRedirectRx) {
                    window.location.href = checkoutURL;
                  } else {
                    window.location.href = reviewPage + internalid;
                  }
                }).catch(function (error) {
                  console.error("Error adding item to cart:", error);
                });
              }
            }
          });
        }

      );
    },
  };

  function coverageTypeHelper() {
    Handlebars.registerHelper('coverageTypeHandlebar', function (comp_code) {
      var coverageType = '';
      switch (comp_code) {
        case "PC": coverageType = "Primary Member + Child(ren)"; break;
        case "PM": coverageType = "Primary Member Only"; break;
        case "PS": coverageType = "Primary Member + Spouse"; break;
        case "PF": coverageType = "Primary Member + Family"; break;
        default: coverageType = "Unknown";
      }
      return new Handlebars.SafeString(coverageType);
    });
  }
});
