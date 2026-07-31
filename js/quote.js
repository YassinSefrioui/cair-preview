/* ============================================================
   C-AIR GLOBAL — quote.js
   Assistant de devis en 4 étapes (adresses, envoi, douane, revue).
   ============================================================ */
(function () {
  'use strict';

  var currentStep = 1;
  var totalSteps = 4;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Navigation entre étapes ---------- */
  function updateStepIndicator() {
    for (var i = 1; i <= totalSteps; i++) {
      var step = $('[data-quote-step="' + i + '"]');
      if (!step) continue;
      step.classList.toggle('is-active', i === currentStep);
      step.classList.toggle('is-done', i < currentStep);
    }
  }

  function showStep(step) {
    $all('.quote-step-content').forEach(function (el) {
      el.classList.toggle('is-active', parseInt(el.getAttribute('data-content-step'), 10) === step);
    });
    currentStep = step;
    updateStepIndicator();
    window.scrollTo({ top: $('.quote-panel').getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' });
  }

  function validateStep(step) {
    var content = $('.quote-step-content[data-content-step="' + step + '"]');
    var valid = true;
    var firstInvalid = null;

    $all('input:not([type="checkbox"]):not([type="radio"]), select, textarea', content).forEach(function (field) {
      if (field.closest('.is-hidden-section')) return;
      var empty = field.hasAttribute('required') && !field.value.trim();
      field.classList.toggle('is-invalid', empty);
      if (empty) {
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!valid && firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstInvalid.focus();
    }
    return valid;
  }

  function nextStep(step) {
    if (!validateStep(currentStep)) return;
    if (currentStep === 3 && !validateCustomsStep()) {
      alert('Please fill in all required fields (Product Description, Shipment Value, Country of Origin, and Purpose).');
      return;
    }
    if (step === 4) generateReviewSummary();
    showStep(step);
  }

  function prevStep(step) {
    showStep(step);
  }

  /* ---------- Type d'envoi : colis ou conteneurs ---------- */
  function switchShippingType(type) {
    var packageOption = $('#packageOption');
    var containerOption = $('#containerOption');
    var packagesSection = $('#packagesSection');
    var containersSection = $('#containersSection');

    packageOption.classList.toggle('is-selected', type === 'package');
    containerOption.classList.toggle('is-selected', type === 'container');
    packagesSection.classList.toggle('is-hidden-section', type !== 'package');
    containersSection.classList.toggle('is-hidden-section', type !== 'container');

    if (type === 'package') {
      updatePackageFields();
    } else {
      updateContainerFields();
    }
  }

  function updatePackageFields() {
    var count = parseInt($('#numberOfPackages').value, 10) || 1;
    var container = $('#packagesContainer');
    container.innerHTML = '';

    for (var i = 1; i <= count; i++) {
      var item = document.createElement('div');
      item.className = 'quote-item';
      item.innerHTML =
        '<h4 class="quote-item__title"><i class="fas fa-box"></i>Package ' + i + '</h4>' +
        '<div class="form">' +
          '<div class="form__row">' +
            '<div>' +
              '<label for="pkg-qty-' + i + '">Quantity of This Package</label>' +
              '<input id="pkg-qty-' + i + '" name="packageQuantity_' + i + '" type="number" min="1" value="1" />' +
              '<p class="quote-item__hint">How many of this exact package type?</p>' +
            '</div>' +
            '<div>' +
              '<label for="pkg-type-' + i + '">Package Type</label>' +
              '<select id="pkg-type-' + i + '" name="packageType_' + i + '">' +
                '<option value="">Select type…</option>' +
                '<option value="box">Box</option>' +
                '<option value="envelope">Envelope</option>' +
                '<option value="pallet">Pallet</option>' +
                '<option value="crate">Crate</option>' +
                '<option value="tube">Tube</option>' +
                '<option value="other">Other</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<label>Package Dimensions</label>' +
            '<div class="dims-row">' +
              '<div><input name="packageLength_' + i + '" type="number" step="0.01" min="0" placeholder="Length" /><span>Length (in)</span></div>' +
              '<div><input name="packageWidth_' + i + '" type="number" step="0.01" min="0" placeholder="Width" /><span>Width (in)</span></div>' +
              '<div><input name="packageHeight_' + i + '" type="number" step="0.01" min="0" placeholder="Height" /><span>Height (in)</span></div>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<label>Package Weight</label>' +
            '<div class="unit-row">' +
              '<input name="packageWeight_' + i + '" type="number" step="0.01" min="0" style="flex:1" />' +
              '<select name="packageWeightUnit_' + i + '"><option value="lbs">lbs</option><option value="kg">kg</option></select>' +
            '</div>' +
          '</div>' +
        '</div>';
      container.appendChild(item);
    }
  }

  function updateContainerFields() {
    var count = parseInt($('#numberOfContainers').value, 10) || 1;
    var container = $('#containersContainer');
    container.innerHTML = '';

    for (var i = 1; i <= count; i++) {
      var item = document.createElement('div');
      item.className = 'quote-item';
      item.innerHTML =
        '<h4 class="quote-item__title"><i class="fas fa-ship"></i>Container ' + i + '</h4>' +
        '<div class="form">' +
          '<div class="form__row">' +
            '<div>' +
              '<label for="ctn-qty-' + i + '">Quantity of This Container</label>' +
              '<input id="ctn-qty-' + i + '" name="containerQuantity_' + i + '" type="number" min="1" value="1" />' +
              '<p class="quote-item__hint">How many of this exact container type?</p>' +
            '</div>' +
            '<div>' +
              '<label for="ctn-type-' + i + '">Container Type</label>' +
              '<select id="ctn-type-' + i + '" name="containerType_' + i + '">' +
                '<option value="">Select type…</option>' +
                '<option value="20ft">20 Foot Container</option>' +
                '<option value="40ft">40 Foot Container</option>' +
                '<option value="opentop">Open Top Container</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<label>Container Weight</label>' +
            '<div class="unit-row">' +
              '<input name="containerWeight_' + i + '" type="number" step="0.01" min="0" style="flex:1" />' +
              '<select name="containerWeightUnit_' + i + '"><option value="lbs">lbs</option><option value="kg">kg</option><option value="tons">tons</option></select>' +
            '</div>' +
          '</div>' +
        '</div>';
      container.appendChild(item);
    }
  }

  /* ---------- Récapitulatif ---------- */
  function esc(v) {
    var div = document.createElement('div');
    div.textContent = v || '';
    return div.innerHTML;
  }

  function generateReviewSummary() {
    var form = $('#quoteForm');
    var data = new FormData(form);
    var shippingType = data.get('shippingType');
    var out = '';

    out += '<div class="review-card"><h3><i class="fas fa-shipping-fast"></i>Shipping Address</h3>' +
      '<p><strong>' + esc(data.get('shippingName')) + '</strong></p>' +
      (data.get('shippingCompany') ? '<p>' + esc(data.get('shippingCompany')) + '</p>' : '') +
      '<p>' + esc(data.get('shippingAddress')) + '</p>' +
      '<p>' + esc(data.get('shippingCity')) + ', ' + esc(data.get('shippingState')) + ' ' + esc(data.get('shippingPostal')) + '</p>' +
      '<p>' + esc(data.get('shippingCountry')) + '</p>' +
      '<p><i class="fas fa-phone" style="margin-right:8px;color:var(--accent)"></i>' + esc(data.get('shippingPhone')) + '</p>' +
      '<p><i class="fas fa-envelope" style="margin-right:8px;color:var(--accent)"></i>' + esc(data.get('shippingEmail')) + '</p>' +
      '</div>';

    out += '<div class="review-card"><h3><i class="fas fa-location-arrow"></i>Receiving Address</h3>' +
      '<p><strong>' + esc(data.get('receivingName')) + '</strong></p>' +
      (data.get('receivingCompany') ? '<p>' + esc(data.get('receivingCompany')) + '</p>' : '') +
      '<p>' + esc(data.get('receivingAddress')) + '</p>' +
      '<p>' + esc(data.get('receivingCity')) + ', ' + esc(data.get('receivingState')) + ' ' + esc(data.get('receivingPostal')) + '</p>' +
      '<p>' + esc(data.get('receivingCountry')) + '</p>' +
      '<p><i class="fas fa-phone" style="margin-right:8px;color:var(--accent)"></i>' + esc(data.get('receivingPhone')) + '</p>' +
      '<p><i class="fas fa-envelope" style="margin-right:8px;color:var(--accent)"></i>' + esc(data.get('receivingEmail')) + '</p>' +
      '</div>';

    out += '<div class="review-card"><h3><i class="fas fa-' + (shippingType === 'package' ? 'box' : 'ship') + '"></i>Shipment Details</h3>' +
      '<p><strong>Type:</strong> ' + (shippingType === 'package' ? 'Packages' : 'Containers') + '</p>';

    if (shippingType === 'package') {
      var numPkg = parseInt(data.get('numberOfPackages'), 10) || 0;
      out += '<p><strong>Total Package Types:</strong> ' + numPkg + '</p>';
      for (var i = 1; i <= numPkg; i++) {
        out += '<div class="review-line">' +
          '<p>Package ' + i + ' (Quantity: ' + esc(data.get('packageQuantity_' + i) || '1') + ')</p>' +
          '<p>Type: ' + esc(data.get('packageType_' + i) || 'Not specified') + '</p>' +
          '<p>Dimensions: ' + esc(data.get('packageLength_' + i) || '0') + ' × ' + esc(data.get('packageWidth_' + i) || '0') + ' × ' + esc(data.get('packageHeight_' + i) || '0') + ' inches</p>' +
          '<p>Weight: ' + esc(data.get('packageWeight_' + i) || '0') + ' ' + esc(data.get('packageWeightUnit_' + i) || 'lbs') + '</p>' +
          '</div>';
      }
    } else {
      var numCtn = parseInt(data.get('numberOfContainers'), 10) || 0;
      var typeNames = { '20ft': '20 Foot Container', '40ft': '40 Foot Container', opentop: 'Open Top Container' };
      out += '<p><strong>Total Container Types:</strong> ' + numCtn + '</p>';
      for (var j = 1; j <= numCtn; j++) {
        var ctnType = data.get('containerType_' + j);
        out += '<div class="review-line">' +
          '<p>Container ' + j + ' (Quantity: ' + esc(data.get('containerQuantity_' + j) || '1') + ')</p>' +
          '<p>Type: ' + esc(typeNames[ctnType] || 'Not specified') + '</p>' +
          '<p>Weight: ' + esc(data.get('containerWeight_' + j) || '0') + ' ' + esc(data.get('containerWeightUnit_' + j) || 'lbs') + '</p>' +
          '</div>';
      }
    }
    out += '</div>';

    out += '<div class="review-card"><h3><i class="fas fa-file-invoice"></i>Customs Information</h3>' +
      '<p><strong>Product Description:</strong></p>' +
      '<p>' + esc(data.get('productDescription') || 'Not provided') + '</p>' +
      '<p><strong>Shipment Value:</strong> ' + esc(data.get('shipmentValue') || '0') + ' ' + esc(data.get('currency') || 'USD') + '</p>' +
      (data.get('hsCode') ? '<p><strong>HS Code:</strong> ' + esc(data.get('hsCode')) + '</p>' : '') +
      '<p><strong>Country of Origin:</strong> ' + esc(data.get('countryOfOrigin') || 'Not specified') + '</p>' +
      '<p><strong>Purpose:</strong> ' + esc(data.get('shipmentPurpose') || 'Not specified') + '</p>' +
      (data.get('insuranceRequired') ? '<p style="color:var(--accent)"><i class="fas fa-shield-alt" style="margin-right:8px"></i>Insurance Requested</p>' : '') +
      '</div>';

    $('#reviewSummary').innerHTML = out;
  }

  /* ---------- Étape 3 : validation spécifique douane ---------- */
  function validateCustomsStep() {
    var desc = $('[name="productDescription"]');
    var value = $('[name="shipmentValue"]');
    var origin = $('[name="countryOfOrigin"]');
    var purpose = $('[name="shipmentPurpose"]');
    var ok = desc.value.trim() && value.value && origin.value.trim() && purpose.value;
    [desc, value, origin, purpose].forEach(function (f) {
      var bad = f === desc || f === origin ? !f.value.trim() : !f.value;
      f.classList.toggle('is-invalid', bad);
    });
    return ok;
  }

  /* ---------- Soumission ---------- */
  function showSuccess(email, phone) {
    $('.quote-step-content[data-content-step="4"]').innerHTML =
      '<div class="quote-success">' +
        '<i class="fas fa-circle-check"></i>' +
        '<h2 class="display" style="font-weight:800;font-size:clamp(28px,3.4vw,38px)">Quote Request Submitted!</h2>' +
        '<p>Thank you for choosing C-Air Global Inc. Our logistics team will review your request.</p>' +
        '<div class="quote-success__list">' +
          '<div><i class="fas fa-check-circle"></i><span>Your quote request has been received and is being reviewed by our logistics team</span></div>' +
          '<div><i class="fas fa-check-circle"></i><span>We will send your quote to ' + esc(email) + '</span></div>' +
          '<div><i class="fas fa-check-circle"></i><span>One of our representatives will contact you at ' + esc(phone) + '</span></div>' +
        '</div>' +
        '<div class="quote-success__actions">' +
          '<a href="index.html" class="btn btn--primary"><i class="fas fa-house"></i>Return Home</a>' +
          '<a href="quote.html" class="btn btn--ghost"><i class="fas fa-plus"></i>New Quote</a>' +
        '</div>' +
      '</div>';
    window.scrollTo({ top: $('.quote-panel').getBoundingClientRect().top + window.scrollY - 140, behavior: 'smooth' });
  }

  function initSubmit() {
    var form = $('#quoteForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!$('#termsAccept').checked) {
        $('#termsAccept').closest('.check-row').style.color = '#e5484d';
        $('#termsAccept').focus();
        return;
      }

      var data = new FormData(form);
      var email = data.get('shippingEmail');
      var phone = data.get('shippingPhone');
      var submitBtn = form.querySelector('button[type="submit"]');
      var originalHtml = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>Sending…';

      fetch('send-quote.php', { method: 'POST', body: data })
        .then(function (res) { return res.text(); })
        .then(function (raw) {
          var payload;
          try {
            payload = JSON.parse(raw.trim().replace(/^﻿/, ''));
          } catch (err) {
            throw new Error('Server error');
          }
          if (!payload.success) throw new Error(payload.message || 'Submission failed');
          showSuccess(email, phone);
        })
        .catch(function () {
          alert('There was an error sending your quote request.\n\nPlease try again or contact us directly at 289-459-1715.');
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalHtml;
        });
    });
  }

  /* ---------- Init ---------- */
  function initQuoteForm() {
    var form = $('#quoteForm');
    if (!form) return;

    $all('[data-next-step]').forEach(function (btn) {
      btn.addEventListener('click', function () { nextStep(parseInt(btn.getAttribute('data-next-step'), 10)); });
    });
    $all('[data-prev-step]').forEach(function (btn) {
      btn.addEventListener('click', function () { prevStep(parseInt(btn.getAttribute('data-prev-step'), 10)); });
    });

    $('#packageOption input').addEventListener('change', function () { switchShippingType('package'); });
    $('#containerOption input').addEventListener('change', function () { switchShippingType('container'); });
    $('#numberOfPackages').addEventListener('change', updatePackageFields);
    $('#numberOfContainers').addEventListener('change', updateContainerFields);

    updatePackageFields();
    initSubmit();
  }

  document.addEventListener('DOMContentLoaded', initQuoteForm);
})();
