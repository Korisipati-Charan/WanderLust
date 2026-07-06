(function () {
  'use strict';

  const forms = document.querySelectorAll('.needs-validation');

  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {

      if (!form.checkValidity()) {
        event.preventDefault();       // Stop form submission
        event.stopPropagation();      // Prevent bubbling
      }

      form.classList.add('was-validated'); // Triggers Bootstrap styles
    }, false);
  });

})();
