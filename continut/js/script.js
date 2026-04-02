window.onload = function() 
{
    document.getElementById("adresa-url").innerHTML = window.location.href;
    
    document.getElementById("browser-info").innerHTML = navigator.appName + " (" + navigator.appVersion + ")";

    let osInfo = "Sistem de operare necunoscut";
    if (navigator.appVersion.indexOf("Win") !== -1) osInfo = "Windows";
    if (navigator.appVersion.indexOf("Mac") !== -1) osInfo = "MacOS";
    if (navigator.appVersion.indexOf("X11") !== -1) osInfo = "UNIX";
    if (navigator.appVersion.indexOf("Linux") !== -1) osInfo = "Linux";
    
    document.getElementById("os-info").innerHTML = osInfo;

    function actualizeazaTimpul() 
    {
        const dataCurenta = new Date();
        document.getElementById("data-ora").innerHTML = dataCurenta.toLocaleString('ro-RO');
    }
    
    actualizeazaTimpul();
    setInterval(actualizeazaTimpul, 1000);

    if (navigator.geolocation) 
    {
        navigator.geolocation.getCurrentPosition(
            function(position) 
            {
                let lat = position.coords.latitude;
                let lon = position.coords.longitude;
                document.getElementById("locatia").innerHTML = "Latitudine: " + lat.toFixed(4) + ", Longitudine: " + lon.toFixed(4);
            },
            function(error) 
            {
                document.getElementById("locatia").innerHTML = "Accesul la locație a fost refuzat sau indisponibil.";
            }
        );
    } 
    
    else 
    {
        document.getElementById("locatia").innerHTML = "Geolocația nu este suportată de acest browser.";
    }

    const canvas = document.getElementById("zona-desen");
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#e0e0e0";
    ctx.fillRect(50, 50, 500, 300);
    
    ctx.font = "24px Arial";
    ctx.fillStyle = "#333333";
    ctx.fillText("Desenează componente Raspberry Pi aici!", 70, 200);

    let primClick = true;
    let startX = 0;
    let startY = 0;

    canvas.addEventListener("click", function(event) 
    {
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (primClick) 
        {
            startX = x;
            startY = y;
            primClick = false;
        } 

        else 
        {
            const latime = x - startX;
            const inaltime = y - startY;

            const culoareContur = document.getElementById("culoare-contur").value;
            const culoareUmplere = document.getElementById("culoare-umplere").value;

            ctx.strokeStyle = culoareContur;
            ctx.fillStyle = culoareUmplere;
            ctx.lineWidth = 3;

            ctx.fillRect(startX, startY, latime, inaltime);
            ctx.strokeRect(startX, startY, latime, inaltime);

            primClick = true;
        }
    });
};

// Funcție pentru inserarea unei linii în tabel
function insereazaLinie() {
    const tabel = document.getElementById("tabel-pi");
    // Preluăm valorile din input-uri
    const pozitie = parseInt(document.getElementById("pozitie").value);
    const culoare = document.getElementById("culoare-tabel").value;

    // Validăm poziția introdusă
    if (isNaN(pozitie) || pozitie < 0 || pozitie > tabel.rows.length) {
        alert("Poziție invalidă pentru inserarea liniei!");
        return;
    }

    // Inserăm un rând nou la poziția specificată
    const randNou = tabel.insertRow(pozitie);
    
    // Numărăm câte celule are primul rând pentru a ști câte celule generăm
    const numarColoane = tabel.rows[0].cells.length;

    // Inserăm celulele și aplicăm culoarea pe FIECARE celulă în parte
    for (let i = 0; i < numarColoane; i++) {
        const celula = randNou.insertCell(i);
        celula.style.backgroundColor = culoare;
        // Text gol pentru a servi doar ca delimitator vizual
        celula.innerHTML = "&nbsp;"; 
    }
}

// Funcție pentru inserarea unei coloane în tabel
function insereazaColoana() {
    const tabel = document.getElementById("tabel-pi");
    const pozitie = parseInt(document.getElementById("pozitie").value);
    const culoare = document.getElementById("culoare-tabel").value;
    const numarLinii = tabel.rows.length;

    if (numarLinii === 0) return;
    
    const numarColoane = tabel.rows[0].cells.length;

    // Validăm poziția introdusă
    if (isNaN(pozitie) || pozitie < 0 || pozitie > numarColoane) {
        alert("Poziție invalidă pentru inserarea coloanei!");
        return;
    }

    // Iterăm prin absolut toate rândurile pentru a insera o celulă nouă la indexul dorit
    for (let i = 0; i < numarLinii; i++) {
        const rândCurent = tabel.rows[i];
        
        // Inserăm o celulă nouă
        const celula = rândCurent.insertCell(pozitie);
        
        // Aplicăm culoarea și o lăsăm ca delimitator
        celula.style.backgroundColor = culoare;
        celula.innerHTML = "&nbsp;";
    }
}