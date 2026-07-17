define("MemberEnrollment.ei1.Main", [
  "MemberEnrollment.ei1.Main.View",
  "MemberEnrollment.ei1.AddDependent.Edit.View",
  "MemberEnrollment.ei1.PlanOptions.View",
  "MemberEnrollment.ei1.PlanOptions.Main",
  "MemberEnrollment.ei1.ReviewPlan.View",
  "MemberEnrollment.ei1.ReviewPlan.Main",
  "MemberEnrollment.ei1.MemberEnrolled.View",
  "MemberEnrollment.ei1.MemberEnrolled.Main",
  "MemberEnrollment.ei1.LoginPage.Model",
], function (AddMemberMainView, AddDependentEditView, PlanOptionsView, planOptionsMain, ReviewPlanView, ReviewPlanMain, MemberEnrolledView, MemberEnrolledMain, LoginPageModel) {
  "use strict";

  return {

    mountToApp: function (container) {
      planOptionsMain.mountToApp(container);
      ReviewPlanMain.mountToApp(container);
      MemberEnrolledMain.mountToApp(container);

      var PageType = container.getComponent("PageType");
      var userProfile = container.getComponent("UserProfile");
      var environment = container.getComponent("Environment");
      var layout = container.getComponent('Layout');
      var loginRegisterPageComponent = container.getComponent("LoginRegisterPage");
      var cart = container.getComponent("Cart");
      var checkout = container.getComponent("Checkout")

      //sending redh agent checkout value on netsuite
      // jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
      //   var redhAgentValue = jQuery('#redh-agent').val();
      //   var redhAgentData = {
      //     fieldId: "custbody_ei1_reef_agent",
      //     type: "string",
      //     value: redhAgentValue,
      //   };

      //   cart.setTransactionBodyField(redhAgentData)
      //     .then(function () {
      //     })
      //     .fail(function (error) {
      //       console.error("setTransactionBodyField failed:", error);
      //     });
      // })

      //sending reef agent checkout value on netsuite
      // jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
      //   var reefAgentValue = jQuery('#reef-agent').val();
      //   var reefAgentData = {
      //     fieldId: "custbody_ei1_reef_agent",
      //     type: "string",
      //     value: reefAgentValue,
      //   };


      //   cart.setTransactionBodyField(reefAgentData)
      //     .then(function () {
      //     })
      //     .fail(function (error) {
      //       console.error("setTransactionBodyField failed:", error);
      //     });
      // })

      jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
        var isSurchargeChecked = jQuery('#surcharge-checkbox-wizard').is(':checked');
        var planDuration;

        if (isSurchargeChecked) {
          // If checked, get value from dropdown (1-11 months)
          planDuration = jQuery('#effective-duration-months').val();
        } else {
          // If NOT checked, force the value to "12 months"
          planDuration = "12 months";
        }

        if (!planDuration) {
          console.warn(" No duration selected");
          return;
        }

        cart.setTransactionBodyField({
          fieldId: "custbody_ei1_plan_duration",
          type: "string",
          value: planDuration
        })
          .catch(function (error) {
            console.error(" setTransactionBodyField failed:", error);
          });

      });

      //sending effective date and coverage period checkout value on netsuite
      // jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
      //   var effectiveDate = jQuery('#effective-date').val();
      //   if (!effectiveDate) {
      //     return;
      //   }

      //   var fields = [
      //     {
      //       fieldId: "custbody_ei1_coverage_period",
      //       type: "string",
      //       value: effectiveDate
      //     },
      //     {
      //       fieldId: "custbody_ei1_effective_date",
      //       type: "string",
      //       value: effectiveDate
      //     }
      //   ];

      //   fields.forEach(function (field) {
      //     console.log('Setting Field:', field.fieldId);
      //     console.log('Value:', field.value);
      //     cart.setTransactionBodyField({
      //       fieldId: field.fieldId,
      //       type: field.type,
      //       value: field.value
      //     })
      //       .then(function () {
      //         console.log(field.fieldId + ' set successfully');
      //       })
      //       .fail(function (error) {
      //         console.error(field.fieldId + ' failed:', error);
      //       });
      //   });
      // });

       jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
        var effectiveDate = jQuery('#effective-date').val();

        var coverageDateData = {
          fieldId: "custbody_ei1_coverage_period",
          type: "string",
          value: effectiveDate,
        };

        cart.setTransactionBodyField(coverageDateData)
          .then(function () {
          })
          .fail(function (error) {
            console.error("setTransactionBodyField failed:", error);
          });
      })

      jQuery(document).on('click', '#order-wizard-step-button-continue', function () {
        var effectiveDate = jQuery('#effective-date').val();

        var effectiveDateData = {
          fieldId: "custbody_ei1_effective_date",
          type: "string",
          value: effectiveDate,
        };

        cart.setTransactionBodyField(effectiveDateData)
          .then(function () {
          })
          .fail(function (error) {
            console.error("setTransactionBodyField failed:", error);
          });
      })


      if (layout && checkout) {
        layout.on("afterShowContent", function (viewName) {
          if (viewName === "checkout") {
            checkout.getCurrentStep().then(function (res) {
              if (res.url == 'opc') {
                cart.getLines().then(function (lines) {
                  if (!lines || lines.length === 0) {
                    var baseUrl = SC.ENVIRONMENT.siteSettings.touchpoints.home;
                    window.location.href = baseUrl + "/add-member";
                  }
                })
              }
            })
          }
        })
      }

      if (layout && environment) {
        layout.on('afterShowContent', function () {
          var fragment = Backbone.history.fragment || '';


          if (fragment === '' || fragment === 'home') {

            window.location.replace(
              'https://www.redirecthealth.com/healthcare-plans/individual-family/'
            );
          }
        });
      }

      if (PageType) {
        createPages(PageType, userProfile, container);
      }

      if (loginRegisterPageComponent) {
        loginRegisterPageComponent.on('beforeRegister', function (obj) {

          var model = new LoginPageModel();

          return model.fetch({
            data: { email: obj.email }
          })
            .then(function (res) {

              // CASE 1 — Email belongs to a Lead
              if (res.stage === "Lead") {
                $('.login-register-register-form-messages').hide();
                $('.register-form-bottom-section').show();

                // show error + stop register
                $('.login-register-register-form-messages').show().html(
                  `<div id="custom-email-error"
                              style="
                                  padding:12px;
                                  border-radius:20px;
                                  margin:10px 0;
                                  font-size:14px;
                                  display:inline-block;
                                  color: #c01a29;
                                  background-color: #fdf0f2;
                                  border: 1px solid #f1ced1;
                              ">
                              This email is already registered. Please login instead.
                        </div>`
                )
                return jQuery.Deferred().reject();
              }

              // CASE 2 — Email belongs to a Customer
              if (res.stage === "Customer") {
                // show error + stop register
                $('.login-register-register-form-messages').show().html(
                  `<div id="custom-email-error"
                              style="
                                  padding:12px;
                                  border-radius:20px;
                                  margin:10px 0;
                                  font-size:14px;
                                  display:inline-block;
                                  color: #c01a29;
                                  background-color: #fdf0f2;
                                  border: 1px solid #f1ced1;
                              ">
                              This email is already registered.
                        </div>`
                )

                return jQuery.Deferred().reject();
              }

              // CASE 3 — Email not found (new user)
              return jQuery.Deferred().resolve();
            });
        });
      }

      // Add transaction tracker
      var myTracker = {
        trackTransaction: function (transaction) {
          window._transactionTracked = true;
        }
      };

      environment.addTracker(myTracker);

      // On order-confirmation, check if transaction made so logout after 10 seconds
      layout.on('afterShowContent', function () {
        var currentFragment = Backbone.history.fragment;
        var login = environment.getSiteSetting('touchpoints.login');
        var origin = 'home';
        var hash = 'add-member#login-register';

        var loginUrl = login + '&origin=' + origin + '&origin_hash=' + hash;

        var checkInterval = setInterval(function () {
          if (window._transactionTracked) {
            var logout_URL = environment.getSiteSetting("touchpoints.logout");

            setTimeout(function () {
              window.location.href = logout_URL;

              setTimeout(function () {
                window.location.href = loginUrl;
              }, 1500);
            }, 7000);

            clearInterval(checkInterval);
          }
        }, 300);

      });

      //Redirect login changes
       container.getLayout().on('beforeRender', function () {
        var login = environment.getSiteSetting('touchpoints.login');
        var origin = 'home';
        var uniqueIdentifier = sessionStorage.getItem('unique_identifier');
        console.log("Unique Identifier in Ind Enr Ext", uniqueIdentifier)

        var hash = uniqueIdentifier === 'redirectrx'
            ? 'plan-options'
            : 'add-member';

        var loginUrl = login + '&origin=' + origin + '&origin_hash=' + hash;

        $(document).ready(function () {
          if ($('.enroll-now-custom-logout').length > 0) {
            $('.enroll-now-custom-logout').each(function () {
              $(this).attr('href', loginUrl)
            });
          }
        })
      })
      
      //onsole.log(userProfile); //jbt
      if (userProfile) {
        var userDetails = userProfile.getUserProfile().then(function (res) {
          layout.addToViewContextDefinition(
            "Home.View",
            "isloggedin",
            "string",
            function () {
              return res.isloggedin;
            }
          );
          layout.addToViewContextDefinition(
            "BrokerStore.ei1.ReefHealth.Main.View",
            "isloggedin",
            "string",
            function () {
              return res.isloggedin;
            }
          );
        });
      }

    },
  };

  function createPages(PageType, userProfile, container) {
    PageType.registerPageType({
      name: "AddMember",
      routes: ["add-member"],
      view: AddMemberMainView,
      defaultTemplate: {
        name: "AddDependent_form.tpl",
        displayName: "Add Member",
      },
      options: {
        userProfile: userProfile.getUserProfile(),
        container: container
      }
    });

    PageType.registerPageType({
      name: "AddDependent",
      routes: ["add-member/:type", "add-member/:type/:id"],
      view: AddDependentEditView,
      defaultTemplate: {
        name: "AddDependent_form_edit.tpl",
        displayName: "Add Dependent",
      },
      options: {
        userProfile: userProfile,
      }
    });
  }

});

