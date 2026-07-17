<style>
    /* General Page Styling */
    body {
        background-color: #F0F3F5;
        font-family: 'Montserrat', sans-serif;
        margin: 0;
        padding: 0;
    }

    /* Main Heading */
    .main-p {
        font-family: Montserrat;
        font-weight: 800;
        font-size: 34px;
        line-height: 35.35px;
        text-align: center;
        color: black;
    }

    .main-p1 {
        font-family: Montserrat;
        text-align: center;
        color: #000;
        line-height: 1.6;
        font-size: 18px;
        max-width: 1017px;
        width: 100%;
    }

    /* Wrapper for Layout */
    .wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
        margin-top: 20px;
    }

    /* Main Card Container */
    .main-card {
        max-width: 1000px;
        width: 100%;
        display: flex;
        gap: 40px;
        justify-content: center;
        align-items: stretch;
        border: 1px solid #DAD9D7;
        border-radius: 24px;
        padding: 20px;
        background-color: #FFFFFF;
    }

    /* New Wrapper for Each Card and Buy Now */
    .card-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 15px;
        width: 100%;
        max-width: 380px;
    }

    .card {
        width: 100%;
        flex-grow: 1;
        border-radius: 16px;
        border: 1px solid #DAD9D7;
        padding: 30px 25px;
        text-align: left;
        background: #FFFFFF;
        box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.05);
        display: flex;
        flex-direction: column;
        gap: 12px;
        transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    }

    .card:hover {
        border-color: #3273c3; 
        transform: scale(1.02); 
        box-shadow: 0px 12px 30px rgba(0, 0, 0, 0.1); 
    }

    .item-name {
        font-family: Montserrat !important;
        font-weight: 800;
        font-size: 18px;
        line-height: 1.3;
        text-align: left;
        color: #002B49;
        margin: 0;
    }

    .item-price p {
        font-family: Montserrat !important;
        font-weight: 800;
        font-size: 32px;
        text-align: left;
        color: #1D70B8;
        margin: 0 0 10px 0;
        display: flex;
        align-items: baseline;
    }

    .item-price p span {
        font-size: 16px;
        font-weight: 600;
        color: #4A4A4A;
        margin-left: 5px;
    }

    /* Dynamic Content Container */
    .item-text {
        font-family: Montserrat !important;
        font-weight: 400;
        font-size: 14px;
        text-align: left;
        color: #333333;
        line-height: 1.5;
    }

    .item-text p {
        margin: 0 0 10px 0;
    }

    .item-text strong,
    .item-text b {
        color: #002B49;
        font-size: 15px;
        display: block;
        margin-top: 15px;
        margin-bottom: 8px;
    }

    .item-text em,
    .item-text i {
        color: #666666;
        display: block;
        margin-bottom: 12px;
    }

    .item-text ul {
        list-style-type: none;
        padding-left: 0;
        margin: 0 0 15px 0;
    }

    .item-text ul li {
        position: relative;
        padding-left: 25px;
        color: #2D3748;
    }

    .item-text ul li::before {
        content: "✔";
        /* Adds the green checkmark */
        position: absolute;
        left: 0;
        top: 0;
        color: #28a745;
        font-size: 14px;
        font-weight: bold;
    }

    /* Plan Details Anchor */
    .item-anchor {
        font-family: Montserrat !important;
        font-weight: 700;
        font-size: 16px;
        line-height: 20px;
        text-align: center;
        color: var(--sc-color-primary);
        text-decoration: none;
        width: 100%;
        height: 52px;
        padding: 16px 10px;
        background-color: white;
        border-radius: 100px;
        cursor: pointer;
        margin: 0 auto;
        border: 2px solid var(--sc-color-primary);
        display: flex;
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
    }

    .item-anchor:hover,
    .item-anchor:active,
    .item-anchor:focus {
        background-color: var(--sc-color-btn-hover);
        border: 2px solid var(--sc-color-btn-hover);
        color: white;
    }

    /* Buy Now Button Container */
    .item-buynow-div {
        width: 100%;
        height: 52px;
        padding: 0;
        background-color: #3273c3;
        border-radius: 10px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: auto;
        /* This forces the button to stick to the bottom of the card! */
    }

    .item-buynow-btn {
        font-family: Montserrat !important;
        font-weight: bold;
        font-size: 17px;
        text-align: center;
        color: #F0F3F5;
        text-decoration: none;
        background-color: transparent;
        border: none;
        cursor: pointer;
        width: 100%;
        height: 100%;
        border-radius: 100px;
    }

    .item-buynow-btn:hover {
        opacity: 0.9;
    }

    /* Back Button Container */
    .back-div-container {
        display: flex;
        width: 100%;
        margin-block: 15px;
    }

    /* Back Button */
    .back-div {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 165px;
        height: 45px;
        border-radius: 24px;
        background: #00000066;
        color: #FFFFFF;
        font-family: Montserrat;
        font-weight: 700;
        font-size: 16px;
        text-decoration: none;
        cursor: pointer;
    }

    .back-div:hover {
        background-color: #afafaf;
        color: #FFFFFF
    }

    /* New Segmented Button Styles */
    .billing-segment-container {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 25px;
        font-family: 'Montserrat', sans-serif;
        border: 1px solid #DAD9D7;
        border-radius: 8px;
        background: #FFFFFF;
        width: fit-content;
        margin-left: auto;
        margin-right: auto;
        overflow: hidden;
    }

    /* Hide the actual checkbox */
    .billing-segment-container input[type="checkbox"] {
        display: none;
    }

    /* Base Button Style */
    .segment-btn {
        padding: 12px 30px;
        font-size: 16px;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
        transition: background-color 0.2s, color 0.2s;
    }

    /* Default State (Monthly is active) */
    .monthly-btn {
        background-color: #3273c3;
        color: #FFFFFF;
        pointer-events: none;
        /* Prevents unchecking if already monthly */
    }

    .annual-btn {
        background-color: #FFFFFF;
        color: #002B49;
    }

    /* Checked State (Annual is active) */
    #annualBillingToggle:checked~.monthly-btn {
        background-color: #FFFFFF;
        color: #002B49;
        pointer-events: auto;
        /* Allows clicking to switch back */
    }

    #annualBillingToggle:checked~.annual-btn {
        background-color: #3273c3;
        color: #FFFFFF;
        pointer-events: none;
        /* Prevents unchecking if already annual */
    }

    .discount-badge {
        background-color: #e7f5e8;
        color: #2e7d32;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 700;
    }

    label {
        margin-bottom: 0px;
    }

    /* People Dropdown Styling */
    .people-dropdown-container {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-top: 20px;
    }

    .people-dropdown-container label {
        font-family: 'Montserrat', sans-serif;
        font-weight: 700;
        font-size: 15px;
        color: #002B49;
        margin-bottom: 10px;

    }

    .people-select {
        font-family: 'Montserrat', sans-serif;
        font-size: 14px;
        padding: 6px 25px 4px 4px;
        border: 1px solid #a8a8a8;
        border-radius: 4px;
        background-color: #f8f9fa;
        color: #000;
        cursor: pointer;
        outline: none;

        -webkit-appearance: none;
        -moz-appearance: none;
        appearance: none;

        background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="%23000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>');
        background-repeat: no-repeat;
        background-position: right 8px center;
        background-size: 14px;
    }

    /* Internet Explorer default arrow remove (Fallback) */
    .people-select::-ms-expand {
        display: none;
    }

    .annual-bonus-text {
        margin-top: -20px;
        margin-bottom: 0px;
    }

    .annual-bonus-text p {
        margin: 0;
    }

    @media screen and (max-width: 768px) {
        .back-div-container {
            justify-content: center;
        }

        .main-p {
            padding: 0 20px;
            text-align: center;
        }
    }

    @media screen and (min-width: 769px) {
        .back-div-container {
            justify-content: flex-start;
            max-width: 1017px;
        }
    }
</style>

<!-- Wrapper for Layout -->
<div class="wrapper">
    <p class="main-p">Membership Offers</p>
    <p class="main-p1">Real healthcare that makes any insurance cost less to use.</p>
    {{#if isRedirectRx}}
    <div class="billing-segment-container">
        <input type="checkbox" id="annualBillingToggle" {{#if isAnnual}}checked{{/if}}>
        <label for="annualBillingToggle" class="segment-btn monthly-btn">Pay Monthly</label>
        <label for="annualBillingToggle" class="segment-btn annual-btn">Pay Annual — save 15%</label>
    </div>
    {{/if}}

    <div class="main-card">
        {{#if data}}
        {{#with data}}
        {{#each items}}
        {{#with this}}
        <!-- Card + Buy Now Wrapper -->
        <div class="card-wrapper">
            <div class="card">
                <p class="item-name">{{itemid}}</p>
                <div class="item-price">
                    <p>{{onlinePrice}}<span>/mo</span></p>
                </div>
                <div class="item-text">{{{itemDescription}}}</div>

                {{#if isAnnual}}
                <div class="annual-bonus-text">
                    <p>billed annually (15% off)</p>
                </div>
                {{/if}}

                <!-- Dropdown only shows for the last item -->
               {{#if @last}}
                <div class="people-dropdown-container">
                    <label for="people-select-{{internalid}}">People:</label>
                    <select id="people-select-{{internalid}}" class="people-select">
                        {{#each dropdownOptions}}
                            <option value="{{value}}" {{#if isSelected}}selected{{/if}}>{{value}}</option>
                        {{/each}}
                    </select>
                </div>
                {{/if}}
                <div class="item-text">{{{itemDetailedDesc}}}</div>
                <!-- Buy Now Button (Outside Card) -->
                <div class="item-buynow-div" data-action="sidebar-toggle-icon-clickable"
                    data-internal-id="{{internalid}}">
                    <button class="item-buynow-btn">Subscribe</button>
                </div>
            </div>



            {{#if pdfURL}}
            <a class="item-anchor" href="{{pdfURL}}" target="_blank">Compare Benefits</a>
            {{/if}}
        </div>
        {{/with}}
        {{/each}}
        {{/with}}
        {{else}}
        <div>No Item Found!</div>
        {{/if}}
    </div>

    <!-- Back Button -->
    <div class="back-div-container">
        <a href="/plan-options" class="back-div">Back</a>
    </div>

</div>

<script>
    $(document).ready(function () {
        var select = $('#effectiveDateSelectInternal');
        select.empty();
        var today = new Date();

        var savedVal = sessionStorage.getItem('effective_date_selected');
        var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        for (var i = 1; i <= 3; i++) {
            var nextMonth = new Date(today.getFullYear(), today.getMonth() + i, 1);
            var month = nextMonth.getMonth() + 1; // 1-12
            var year = nextMonth.getFullYear();

            var formattedText = monthNames[nextMonth.getMonth()] + " 01, " + year;
            var formattedBackend = (month < 10 ? '0' + month : month) + "/01/" + year;

            select.append(`<option value="${formattedBackend}">${formattedText}</option>`);
        }

        if (savedVal) {
            select.val(savedVal);
        } else {
            var defaultValue = select.val();
            sessionStorage.setItem('effective_date_selected', defaultValue);
        }
    });
</script>