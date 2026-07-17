define('CustomRegisterFields.ei1.Main'
  , [
    'CustomRegisterFields.ei1.LoginRegister.View'
  ]
  , function
    (
      CustomRegisterFieldsView
    ) {
    'use strict';

    return {
      mountToApp: function mountToApp(container) {
        var LoginRegisterPage = container.getComponent('LoginRegisterPage');
        var layout = container.getComponent("Layout");

        layout.addToViewEventsDefinition(
          'LoginRegister.Register.View',
          'click [data-action="register-form-toggler"]',
          function () {
            $('#custom-login-form').toggle();
            $('#custom-register-form').toggle();
          }
        )
        layout.addToViewEventsDefinition(
          'LoginRegister.Login.View',
          'click [data-action="login-form-toggler"]',
          function () {
            $('#custom-login-form').toggle();
            $('#custom-register-form').toggle();
          }
        )

        if (LoginRegisterPage) {
          LoginRegisterPage.addChildView('Register.CustomFields', function () {
            return new CustomRegisterFieldsView
              ({
                LoginRegisterPage: LoginRegisterPage
              })
          });
        }
      }
    };
  });
