window.onload = function() {
    document.getElementById("adresa-url").innerHTML = window.location.href;
    
    document.getElementById("browser-info").innerHTML = navigator.appName + " (" + navigator.appVersion + ")";

    let osInfo = "Sistem de operare necunoscut";
    if (navigator.appVersion.indexOf("Win") !== -1) osInfo = "Windows";
    if (navigator.appVersion.indexOf("Mac") !== -1) osInfo = "MacOS";
    if (navigator.appVersion.indexOf("X11") !== -1) osInfo = "UNIX";
    if (navigator.appVersion.indexOf("Linux") !== -1) osInfo = "Linux";
    
    document.getElementById("os-info").innerHTML = osInfo;

    function actualizeazaTimpul() {
        const dataCurenta = new Date();
        document.getElementById("data-ora").innerHTML = dataCurenta.toLocaleString('ro-RO');
    }
    
    actualizeazaTimpul();
    setInterval(actualizeazaTimpul, 1000);

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                let lat = position.coords.latitude;
                let lon = position.coords.longitude;
                document.getElementById("locatia").innerHTML = "Latitudine: " + lat.toFixed(4) + ", Longitudine: " + lon.toFixed(4);
            },
            function(error) {
                document.getElementById("locatia").innerHTML = "Accesul la locație a fost refuzat sau indisponibil.";
            }
        );
    } else {
        document.getElementById("locatia").innerHTML = "Geolocația nu este suportată de acest browser.";
    }
};