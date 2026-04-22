# Raspberry Pi - Website (HTML, CSS, JavaScript)

Site web responsive dedicat ecosistemului Raspberry Pi.

## Tehnologii folosite
- HTML5
- CSS
- JavaScript

## Pagini

### Acasa
Pagina principala cu descrierea sectiunilor site-ului.

### Inregistreaza
Formular de creare profil personal (nume, prenume, email, telefon, parola).

### Video
Colectie de tutoriale YouTube despre Raspberry Pi 5,
inclusiv proiecte pentru incepatori.

### Despre
Informatii tehnice despre Raspberry Pi 5 (CPU, RAM, stocare,
conectivitate) cu link de achizitie si formular de contact.

### Desen
Reprezentare vectoriala SVG a unui Raspberry Pi construita
din figuri geometrice, cu animatie LED care clipeste.

### Invat
Sectiune interactiva cu:
- Informatii despre mediul de navigare (data, locatie, browser, OS)
- Desen Canvas cu dreptunghiuri si selectie culori
- Tabel dinamic 

### Persoane
Lista de persoane incarcata dintr-un fisier XML,
afisata intr-un tabel (nume, prenume, varsta, adresa).

### Verifica
Formular de autentificare pentru verificarea contului de membru.

### Cumparaturi
Lista de cumparaturi pentru proiecte Raspberry Pi,
cu salvare in LocalStorage sau indexedDB, cu optiune de eliminare produse.

## Rulare locala
Site-ul necesita un server local pentru functionarea corecta
a tuturor functionalitaților (ex: incarcare XML).

Poate fi rulat cu orice server local, de exemplu:
- Live Server (extensie VS Code)
- Python: `python -m http.server 5678`
