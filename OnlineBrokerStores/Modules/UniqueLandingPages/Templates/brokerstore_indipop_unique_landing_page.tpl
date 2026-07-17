<!-- This template renders a custom reefHealth landing page ONLY when a vendor id 313828(reefHealth) is available  from the view context. -->
<div class="header header-img">Indipop Benefits Plans</div>

<div class="intro-section">
  <h2>Your Health, Your Way:<br><span class="highlight">Choose a Healthcare Plan That Fits You!</span></h2>
  <p class="subtext">Discover iEverydayCARE® – the healthcare plan that offers no-cost coverage for your most common
    needs, giving you 24/7 access to care with less worry and more support.</p>

  <!-- User Age Div -->
  <div class="step-form">
    <div class="step">
      <label>Step 1: Select your age range:</label>
      <select id="ageRangeSelect">
        <option value="18-44">18 to 44</option>
        <option value="45-59">45 to 59</option>
        <option value="60-64">60 to 64</option>
      </select>
    </div>

    <!-- Coverage Tier Div -->
    <div class="step">
      <label>Step 2: Select your coverage:</label>
      <select id="coverageSelect">
        <option value="PM">Primary Member Only</option>
        <option value="PS">Primary Member + Spouse</option>
        <option value="PC">Primary Member + Child(ren)</option>
        <option value="PF">Primary Member + Family</option>
      </select>
    </div>

    <div class="step">
      <a target="_blank"
        href="https://6922554.app.netsuite.com/core/media/media.nl?id=59118&c=6922554&h=09pfqCPEvb3Qjy-extQS1ygAGfGp9jlHIpY3J8lmshNyr0xN&_xt=.pdf"
        class="summary-btn" id="getSummary">Benefit Summary</a>
    </div>
  </div>
</div>

<!-- Iterates over matchedItems and dynamically renders a plan card for each item with name, price, description, and enroll link -->
<div class="plans">
  {{#each matchedItems}}
  <div class="plan">
    <h3 id="itemname-{{@index}}">{{this.storedisplayname2}}</h3>
    <div class="price" id="price-{{@index}}">{{this.pricelevel5_formatted}}</div>
    <div class="plan-desc-list" id="description-{{@index}}">{{{this.storedetaileddescription}}}</div>
    <a class="cta-button" style="text-decoration: none; color: white"
      href="https://rdhenroll-sb2.ei1dev.com/sca-dev-2024-2-0/checkout.ssp?is=login&login=T&origin=home&origin_hash=add-member#login-register">Enroll
      Now</a>
  </div>
  {{/each}}
</div>