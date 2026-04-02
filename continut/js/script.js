// Am învelit toată logica veche din window.onload în această funcție
function incarcaJS() 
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
        const elementData = document.getElementById("data-ora");
        if(elementData) 
        {
            const dataCurenta = new Date();
            elementData.innerHTML = dataCurenta.toLocaleString('ro-RO');
        }
    }
    
    actualizeazaTimpul();

    if(window.intervalTimp) clearInterval(window.intervalTimp);
    window.intervalTimp = setInterval(actualizeazaTimpul, 1000);

    if (navigator.geolocation) 
    {
        navigator.geolocation.getCurrentPosition
        (
            function(position) 
            {
                let lat = position.coords.latitude;
                let lon = position.coords.longitude;
                let el = document.getElementById("locatia");
                if(el) el.innerHTML = "Latitudine: " + lat.toFixed(4) + ", Longitudine: " + lon.toFixed(4);
            },
            function(error) 
            {
                let el = document.getElementById("locatia");
                if(el) el.innerHTML = "Accesul la locație a fost refuzat sau indisponibil.";
            }
        );
    } 
    else 
    {
        let el = document.getElementById("locatia");
        if(el) el.innerHTML = "Geolocația nu este suportată de acest browser.";
    }

    const canvas = document.getElementById("zona-desen");
    if(canvas) 
    {
        const ctx = canvas.getContext("2d");
        
        ctx.font = "24px Arial";
        ctx.fillStyle = "#333333";

        let primClick = true;
        let startX = 0;
        let startY = 0;

        canvas.onmousedown = function(event) 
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
        };
    }
}

function insereazaLinie() 
{
    const tabel = document.getElementById("tabel-pi");
    if(!tabel) 
        return;
    
    const pozitie = parseInt(document.getElementById("pozitie").value);
    const culoare = document.getElementById("culoare-tabel").value;

    if (isNaN(pozitie) || pozitie < 0 || pozitie > tabel.rows.length) 
    {
        alert("Poziție invalidă pentru inserarea liniei!");
        return;
    }

    const randNou = tabel.insertRow(pozitie);
    const numarColoane = tabel.rows[0].cells.length;

    for (let i = 0; i < numarColoane; i++) 
    {
        const celula = randNou.insertCell(i);
        celula.style.backgroundColor = culoare;
        celula.innerHTML = "&nbsp;"; 
    }
}

function insereazaColoana() 
{
    const tabel = document.getElementById("tabel-pi");
    if(!tabel) 
        return;

    const pozitie = parseInt(document.getElementById("pozitie").value);
    const culoare = document.getElementById("culoare-tabel").value;
    const numarLinii = tabel.rows.length;

    if (numarLinii === 0) 
        return;
    
    const numarColoane = tabel.rows[0].cells.length;

    if (isNaN(pozitie) || pozitie < 0 || pozitie > numarColoane) 
    {
        alert("Poziție invalidă pentru inserarea coloanei!");
        return;
    }

    for (let i = 0; i < numarLinii; i++) 
    {
        const rândCurent = tabel.rows[i];
        const celula = rândCurent.insertCell(pozitie);
        celula.style.backgroundColor = culoare;
        celula.innerHTML = "&nbsp;";
    }
}