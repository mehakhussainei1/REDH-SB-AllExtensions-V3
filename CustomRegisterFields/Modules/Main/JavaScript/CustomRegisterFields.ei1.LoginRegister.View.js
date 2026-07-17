define('CustomRegisterFields.ei1.LoginRegister.View'
  , [
    'Backbone',
    'jQuery'
    , 'custom_register_fields_ei1_login_register.tpl',
    'underscore'
  ]
  , function
    (
      Backbone,
      jQuery
      , custom_register_fields_ei1_login_register_tpl,
      _
    ) {
    'use strict';

    return Backbone.View.extend({
      template: custom_register_fields_ei1_login_register_tpl,

      events: {
        'blur [id="custentity_social_security_num"]': 'ssnValidation',
        'blur [id="custentity_dob"]': 'dobValidation',
      },

      initialize: function () {
        var self = this;

        this.options.LoginRegisterPage.on('beforeRegister', function (formFields) {
          $('#custentity_ei1_customer_password').val(formFields.password);
      
          if (!formFields.custentity_social_security_num) {
            // self.showError(_.translate("Please enter social security number."));
            return jQuery.Deferred().reject();
          }
          else if (!formFields.custentity_dob) {
            // self.showError(_.translate("Please enter Date of birth."));
            return jQuery.Deferred().reject();
          }
        })
      },
    
      ssnValidation: function () {
        if (!$('#custentity_social_security_num').val()) {
          $('#register-ssn-error').css('display', 'inline-block');
        } else {
          $('#register-ssn-error').css('display', 'none');
        }
      },
      dobValidation: function () {
        if (!$('#custentity_dob').val()) {
          $('#register-dob-error').css('display', 'inline-block')
        } else {
          $('#register-dob-error').css('display', 'none')
        }
      }
    });
  });
