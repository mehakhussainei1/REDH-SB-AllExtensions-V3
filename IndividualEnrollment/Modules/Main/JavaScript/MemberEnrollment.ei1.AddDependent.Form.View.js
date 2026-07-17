define('MemberEnrollment.ei1.AddDependent.Form.View', [
    'Backbone',
    'SCFormView',
    'Utils',
    'AddDependent_form.tpl',
    'MemberEnrollment.ei1.AddDependent.Model'
], function (
    Backbone,
    SCFormViewModule,
    Utils,
    AddDependent_form_tpl,
    AddDependentModel
) {
    'use strict';

    var myModel = "";
    var dependentId = "";
    var SCFormView = SCFormViewModule.SCFormView;

    function AddDependentFormView(options) {
        myModel = options.myModel;
        if (myModel) {
            myModel.then(function (res) {
                preFillValues(res)
            })
        }
        dependentId = options.dependentId;

        this.userDetails = options.userDetails;
        window.userDetails = this.userDetails;
        SCFormView.call(this, new AddDependentModel())
        this.template = AddDependent_form_tpl;
        this.routeData = options && options.data;
    }

    AddDependentFormView.prototype = Object.create(SCFormView.prototype)
    AddDependentFormView.prototype.constructor = AddDependentFormView;

    AddDependentFormView.prototype.getEvents = function () {
        return {
            'submit form': 'saveForm',
            'click .cancel': 'cancelBtnFunction',
            'blur .custom-form-input': 'customValidator'
        }
    }
    AddDependentFormView.prototype.getAge = function (dateString) {
        if (!dateString) {
            return 0;
        }

        var today = new Date();
        var birthDate = new Date(dateString);
        // Basic calculation: Current Year minus Birth Year
        var age = today.getFullYear() - birthDate.getFullYear();
        // Month difference check
        var monthDifference = today.getMonth() - birthDate.getMonth();
        // If current month is before birth month, or it's the same month but 
        // today's date is before the birth date, subtract 1 year.
        if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };
    AddDependentFormView.prototype.customValidator = function (e) {
        var element = e.target;
        var id = element.id;
        var value = element.value.trim();

        var dobValue = jQuery('#dob').val();
        var age = this.getAge(dobValue);
        var isChild = this.routeData === 'Child';
        var isAdultChild = (isChild && age >= 18);

        // Always update labels if DOB changes, even if value is empty
        if (id === 'dob' && isChild) {
            this.updateRequirementLabels(age);
        }

        if (!value) {
            if (element.hasAttribute('required')) {
                jQuery('#' + id + '-error').css('display', 'inline-block');
            } else {
                jQuery('#' + id + '-error').css('display', 'none'); // Hide error for empty optional fields
            }
            return;
        }

        if (id === 'email') {
            var emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
            if (!emailPattern.test(value)) {
                jQuery('#' + id + '-error').css('display', 'inline-block');
            } else {
                jQuery('#' + id + '-error').css('display', 'none');
            }
        } else if (id === 'phone') {
            var phone = value.replace(/\D/g, '');
            var phonePattern = /^\d{10}$/;
            var formattedValue = '';

            if (phone.length > 0) {
                formattedValue = '(' + phone.substring(0, 3);
            }
            if (phone.length > 3) {
                formattedValue += ') ' + phone.substring(3, 6);
            }
            if (phone.length > 6) {
                formattedValue += '-' + phone.substring(6, 10);
            }

            element.value = formattedValue; // Update input with formatted number

            if (element.hasAttribute('required') || isAdultChild || phone.length > 0) {
                if (formattedValue.length < 14 || (formattedValue.length > 14 && !phonePattern.test(phone))) {
                    jQuery('#' + id + '-error').css('display', 'inline-block').text('Please enter a valid 10-digit phone number');
                } else {
                    jQuery('#' + id + '-error').css('display', 'none');
                }
            }
        }
    };

    AddDependentFormView.prototype.updateRequirementLabels = function (age) {
        // Target specifically within the form to avoid global conflicts
        var $form = jQuery('.member-enrollment-form');
        if (this.routeData === 'Child') {
            if (age >= 18) {
                $form.find('.dynamic-req').show();
                $form.find('.opt-text').hide();
            } else {
                $form.find('.dynamic-req').hide();
                $form.find('.opt-text').show();
                $form.find('#email-error, #phone-error').hide();
            }
        }
    };

    AddDependentFormView.prototype.saveForm = function (e) {
        e.preventDefault();

        var self = this;
        var dobValue = jQuery('#dob').val();
        var age = this.getAge(dobValue);
        var isChild = this.routeData === 'Child';
        var isSpouse = this.routeData === 'Spouse';
        var isAdultChild = (isChild && age >= 18);

        // OPTIMIZATION: One variable to rule them all
        var isRequired = isSpouse || isAdultChild;
        var emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        var hasError = false;

        //Collective Validation Loop
        var fieldsToCheck = ['first-name', 'last-name', 'ssn', 'dob', 'email', 'phone'];

        fieldsToCheck.forEach(function (id) {
            var $input = jQuery('#' + id);
            var val = $input.val().trim();

            // Determine if this field is mandatory
            // Has 'required' attribute OR is an Adult Child checking email/phone
            var isRequired = $input.attr('required') || (isAdultChild && (id === 'email' || id === 'phone'));

            if (isRequired && !val) {
                // Field is empty but required
                var errorMsg = (id === 'email' || id === 'phone') ? id.charAt(0).toUpperCase() + id.slice(1) + " is required" : "";
                if (errorMsg) jQuery('#' + id + '-error').text(errorMsg);

                jQuery('#' + id + '-error').show();
                hasError = true;
            }
            else if (val) {
                // Field has value, check format for Email/Phone
                if (id === 'email' && !emailPattern.test(val)) {
                    jQuery('#' + id + '-error').show().text("Please enter a valid email address");
                    hasError = true;
                }
                else if (id === 'phone') {
                    var digits = val.replace(/\D/g, '');
                    if (digits.length !== 10) {
                        jQuery('#' + id + '-error').show().text("Please enter a valid 10-digit phone number");
                        hasError = true;
                    } else {
                        jQuery('#' + id + '-error').hide();
                    }
                }
                else {
                    jQuery('#' + id + '-error').hide();
                }
            }
            else {
                // Case 3: Field is empty and optional
                jQuery('#' + id + '-error').hide();
            }
        });

        // 4. Stop if any error was found
        if (hasError) {
            // Scroll to the first error
            jQuery('html, body').animate({
                scrollTop: jQuery(".custom-error-message:visible").first().offset().top - 100
            }, 200);
            return false;
        }



        // Spouse Age Check
        if (isSpouse && age < 18 && dobValue) {
            jQuery("#dob-error").css('display', 'inline-block').text("Spouse must be 18 years or older.");
            return false;
        }

        // Optimized Email Check
        var emailInput = document.getElementById('email');
        if (emailInput) {
            var email = emailInput.value.trim();
            var isInvalidFormat = email.length > 0 && !emailPattern.test(email);

            if ((isRequired && !email) || isInvalidFormat) {
                var msg = isRequired && !email ? "Email is required" : "Please enter a valid email address";
                $("#email-error").show().text(msg);
                return false;
            }
            $("#email-error").hide();
        }

        // Optimized Phone Check
        var phoneInput = document.getElementById('phone');
        if (phoneInput) {
            var phone = phoneInput.value.replace(/\D/g, '');
            var isInvalidPhone = phone.length > 0 && phone.length !== 10;

            if ((isRequired && !phone) || isInvalidPhone) {
                var pMsg = isRequired && !phone ? "Phone number is required" : "Please enter a valid 10-digit phone number";
                $("#phone-error").css('display', 'inline-block').text(pMsg);
                return false;
            }
            $("#phone-error").hide();
        }

        // --- Original SCFormView Call ---
        var promise = SCFormView.prototype.saveForm.call(this, e);

        promise.then(function (response) {
            Backbone.history.navigate('/add-member', { trigger: true });
        })
            .catch(function (error) {
                console.error('Error saving form:', error);
            });

        return promise;
    };


    //Logic for spouse and dependent form values
    AddDependentFormView.prototype.getFormValues = function (form) {
        var formValues = form.serializeObject();
        var objToReturn = {
            dateOfBirth: formValues.addMemberDOB_spouse ? formValues.addMemberDOB_spouse : formValues.addMemberDOB_dep,
            email: formValues.addMemberEmail_spouse ? formValues.addMemberEmail_spouse : formValues.addMemberEmail_dep,
            firstName: formValues.addMemberFirstName_spouse ? formValues.addMemberFirstName_spouse : formValues.addMemberFirstName_dep,
            gender: formValues.addMemberGender_spouse ? formValues.addMemberGender_spouse : formValues.addMemberGender_dep,
            lastName: formValues.addMemberLastName_spouse ? formValues.addMemberLastName_spouse : formValues.addMemberLastName_dep,
            phone: formValues.addMemberPhone_spouse ? formValues.addMemberPhone_spouse : formValues.addMemberPhone_dep,
            ssn: formValues.addMemberSSN_spouse ? formValues.addMemberSSN_spouse : formValues.addMemberSSN_dep,
            relation: formValues.addMemberFirstName_spouse ? 1 : 2,

        };
        return {
            objToReturn: objToReturn,
            dependentId: dependentId ? dependentId : false
        }
    }

    AddDependentFormView.prototype.getContext = function () {
        return {
            model: this.formModel,
            userDetails: this.userDetails,
            isSpouse: this.routeData === 'Spouse',
            isChild: this.routeData === 'Child',
        }
    }

    return AddDependentFormView


    function preFillValues(values) {
        $(document).ready(function () {

            $('#first-name').val(values.firstName)
            $('#last-name').val(values.lastName)
            $('#email').val(values.email)
            $('#ssn').val(values.socialSecurity)
            $('#dob').val(values.dateOfBirth)
            // Trigger the DOB logic after pre-filling to set correct labels immediately
            jQuery('#dob').trigger('blur');
            var rawPhone = values.phoneNumber.replace('+1', '');
            if (rawPhone.length === 10) {
                var formattedPhone = '(' + rawPhone.slice(0, 3) + ') ' + rawPhone.slice(3, 6) + '-' + rawPhone.slice(6);
                $('#phone').val(formattedPhone);
            } else {
                $('#phone').val(values.phoneNumber); // fallback
            }
            $('input[name="addMemberGender_spouse"], input[name="addMemberGender_dep"]').filter('[value="' + values.gender + '"]').prop('checked', true);
        })
    }
})
