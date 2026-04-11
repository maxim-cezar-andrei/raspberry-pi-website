// --- FUNCȚIA PENTRU VERIFICA.HTML ---
function verificaDatele() {
    const userIntrodus = document.getElementById("nume-verif").value.trim();
    const parolaIntrodusa = document.getElementById("parola-verif").value.trim();
    const mesaj = document.getElementById("mesaj-rezultat");

    if (!userIntrodus || !parolaIntrodusa) {
        mesaj.innerText = "Te rog completează ambele câmpuri!";
        mesaj.style.color = "orange";
        return;
    }

    // Cerere AJAX pentru a citi fișierul
    fetch('/resurse/utilizatori.json')
        .then(response => response.text()) // Luăm textul brut
        .then(text => {
            const utilizatori = JSON.parse(text); // Îl transformăm în obiect (cerința JSON3)

            // Căutăm utilizatorul
            let contValid = utilizatori.find(u => u.utilizator === userIntrodus && u.parola === parolaIntrodusa);

            if (contValid) {
                mesaj.innerText = "✅ Utilizator și parolă corecte!";
                mesaj.style.color = "green";
            } else {
                mesaj.innerText = "❌ Utilizator sau parolă incorecte!";
                mesaj.style.color = "red";
            }
        })
        .catch(eroare => {
            console.error("Eroare AJAX:", eroare);
            mesaj.innerText = "Eroare la conectarea cu serverul.";
            mesaj.style.color = "red";
        });
}


// --- FUNCȚIA PENTRU INREGISTREAZA.HTML ---
function trimiteInregistrarea() {
    const nume = document.getElementById("nume_utilizator").value.trim();
    const parola = document.getElementById("parola").value.trim();

    if (!nume || !parola) {
        alert("Completează numele de utilizator și parola!");
        return;
    }

    const dateNoi = {
        utilizator: nume,
        parola: parola
    };

    // Trimitem datele la server prin POST
    fetch('/api/utilizatori', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dateNoi)
    })
    .then(response => {
        if (response.ok) {
            alert("Contul a fost înregistrat cu succes la server!");
            // Golim câmpurile după succes
            document.getElementById("nume_utilizator").value = "";
            document.getElementById("parola").value = "";
        } else {
            alert("A apărut o eroare la salvarea pe server.");
        }
    })
    .catch(eroare => console.error("Eroare POST:", eroare));
}