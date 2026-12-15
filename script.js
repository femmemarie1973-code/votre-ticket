/* ============================================================
   CONFIGURATION EMAILJS
   ============================================================ */
const EMAILJS_SERVICE_ID  = 'service_77krq9d';
const EMAILJS_TEMPLATE_ID = 'template_ictitci';
const EMAILJS_PUBLIC_KEY  = 'aWs4XDxSQTCNra-05';

/* ============================================================
   INITIALISATION EMAILJS
   ============================================================ */
emailjs.init(EMAILJS_PUBLIC_KEY);

/* ============================================================
   RÉFÉRENCES DOM
   ============================================================ */
const form = document.getElementById('formAuth');
const inputNomPrenom = document.getElementById('nomPrenom');
const inputCode = document.getElementById('codeRetrait');
const inputPrix = document.getElementById('prix');
const inputEmail = document.getElementById('email');
const btnSubmit = document.getElementById('btnSubmit');
const divResultat = document.getElementById('resultat');
const btnRecharger = document.getElementById('btnRecharger');

/* ============================================================
   REGEX DE VALIDATION — 12 ÉLÉMENTS MAXIMUM
   Format attendu : X X X X X X X X X X X X
   ============================================================ */
const regexCode = /^[A-Z0-9]( [A-Z0-9]){11}$/;
const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ============================================================
   AUTO-FORMATAGE CODE DE RETRAIT (12 ÉLÉMENTS MAX)
   ============================================================ */
inputCode.addEventListener('input', (e) => {
  e.target.value = e.target.value.toUpperCase();
  e.target.classList.remove('invalid');
  divResultat.classList.remove('show');
});

inputCode.addEventListener('keyup', (e) => {
  let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  val = val.slice(0, 12); // 12 éléments maximum
  e.target.value = val.split('').join(' ');
});

/* ============================================================
   OPTION CACHER LE CODE (OUI / NON)
   ============================================================ */
const radiosCacherCode = document.querySelectorAll('input[name="cacher_code"]');

radiosCacherCode.forEach(radio => {
  radio.addEventListener('change', () => {
    const selected = document.querySelector('input[name="cacher_code"]:checked');
    if (selected && selected.value === 'oui') {
      inputCode.classList.add('masked');
    } else {
      inputCode.classList.remove('masked');
    }
    // Retirer l'état d'erreur éventuel lors du changement
    inputCode.classList.remove('invalid');
  });
});

/* ============================================================
   AUTO-FORMATAGE PRIX
   ============================================================ */
inputPrix.addEventListener('input', (e) => {
  let val = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.');
  e.target.value = val;
});

inputPrix.addEventListener('blur', (e) => {
  let val = parseFloat(e.target.value.replace(',', '.').replace(' €', ''));
  if (!isNaN(val)) {
    e.target.value = val.toFixed(2).replace('.', ',') + ' €';
  }
});

inputPrix.addEventListener('focus', (e) => {
  e.target.value = e.target.value.replace(' €', '');
});

/* ============================================================
   RESET VISUEL SUR SAISIE
   ============================================================ */
inputNomPrenom.addEventListener('input', (e) => {
  e.target.classList.remove('invalid');
  divResultat.classList.remove('show');
});

inputEmail.addEventListener('input', (e) => {
  e.target.classList.remove('invalid');
  divResultat.classList.remove('show');
});

document.querySelectorAll('input[name="type_recharge"]').forEach(radio => {
  radio.addEventListener('change', () => {
    divResultat.classList.remove('show');
  });
});

/* ============================================================
   AFFICHAGE DU RÉSULTAT
   ============================================================ */
function afficherResultat(type, titre, message) {
  divResultat.className = 'resultat show ' + type;
  divResultat.innerHTML = `
    <span class="titre-resultat">${titre}</span>
    <div>${message}</div>
  `;
  divResultat.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ============================================================
   SOUMISSION DU FORMULAIRE
   ============================================================ */
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // --- Récupération des valeurs ---
  const nomPrenom = inputNomPrenom.value.trim();
  const code = inputCode.value.trim();
  const prix = inputPrix.value.trim();
  const email = inputEmail.value.trim();
  const typeRechargeSelected = document.querySelector('input[name="type_recharge"]:checked');

  // --- Validation : Nom et Prénom ---
  if (!nomPrenom || nomPrenom.length < 3) {
    inputNomPrenom.classList.add('invalid');
    inputNomPrenom.focus();
    afficherResultat('erreur', 'Nom invalide', 'Veuillez saisir un nom complet valide (minimum 3 caractères).');
    return;
  }

  // --- Validation : Type de recharge ---
  if (!typeRechargeSelected) {
    afficherResultat('erreur', 'Type de recharge manquant', 'Veuillez sélectionner un type de recharge avant de continuer.');
    return;
  }

  // --- Validation : Code de retrait ---
  if (!code) {
    inputCode.classList.add('invalid');
    inputCode.focus();
    afficherResultat('erreur', 'Code vide', 'Veuillez saisir votre code de retrait.');
    return;
  }

  if (!regexCode.test(code)) {
    inputCode.classList.add('invalid');
    inputCode.focus();
    afficherResultat('erreur', 'Code invalide', 'Le format attendu est : <strong>o o o o o o o o o o o o</strong> (12 éléments).');
    return;
  }

  // --- Validation : Prix ---
  if (!prix) {
    inputPrix.classList.add('invalid');
    inputPrix.focus();
    afficherResultat('erreur', 'Prix vide', 'Veuillez saisir le prix.');
    return;
  }

  const prixNum = parseFloat(prix.replace(',', '.').replace(' €', ''));
  if (isNaN(prixNum) || prixNum < 0) {
    inputPrix.classList.add('invalid');
    inputPrix.focus();
    afficherResultat('erreur', 'Prix invalide', 'Veuillez saisir un prix valide.');
    return;
  }

  // --- Validation : Email ---
  if (!email) {
    inputEmail.classList.add('invalid');
    inputEmail.focus();
    afficherResultat('erreur', 'Email vide', 'Veuillez saisir votre adresse email.');
    return;
  }

  if (!regexEmail.test(email)) {
    inputEmail.classList.add('invalid');
    inputEmail.focus();
    afficherResultat('erreur', 'Email invalide', 'Veuillez saisir une adresse email valide.');
    return;
  }

  // --- État de chargement ---
  btnSubmit.disabled = true;
  btnSubmit.classList.add('loading');
  btnSubmit.textContent = 'Authentification...';
  divResultat.classList.remove('show');

  try {
    // --- Envoi via EmailJS ---
    const response = await emailjs.sendForm(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      form,
      { publicKey: EMAILJS_PUBLIC_KEY }
    );

    console.log('EmailJS réponse :', response);

    // --- Succès : réinitialisation silencieuse ---
    form.reset();
    inputCode.classList.remove('masked');

  } catch (err) {
    // --- Erreur EmailJS ---
    console.error('Erreur EmailJS :', err);

    let messageErreur = 'Impossible d\'envoyer la demande. Veuillez réessayer.';

    if (err && err.text) {
      messageErreur = `Erreur technique : ${err.text}`;
    } else if (err && err.status === 0) {
      messageErreur = 'Problème de connexion. Vérifiez votre connexion internet.';
    }

    afficherResultat('erreur', 'Erreur d\'envoi', messageErreur);

  } finally {
    // --- Réinitialiser le bouton ---
    btnSubmit.disabled = false;
    btnSubmit.classList.remove('loading');
    btnSubmit.textContent = 'controler mon ticket';
  }
});

/* ============================================================
   BOUTON RECHARGER
   ============================================================ */
btnRecharger.addEventListener('click', () => {
  alert('Vous allez être redirigé vers la page de recharge sécurisée.');
});

/* ============================================================
   TOUCHE ENTRÉE sur le prix → soumission
   ============================================================ */
inputPrix.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
});
