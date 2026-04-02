function incarcaPersoane() {
    // 1. Facem cererea AJAX pentru fișierul XML din folderul resurse
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function() {
        if (this.readyState == 4 && this.status == 200) {
            // Dacă am primit cu succes XML-ul, apelăm funcția de generare a tabelului
            genereazaTabel(this);
        } else if (this.readyState == 4) {
            document.getElementById("mesaj-incarcare").innerHTML = "Eroare la încărcarea datelor.";
        }
    };
    xhttp.open("GET", "resurse/persoane.xml", true);
    xhttp.send();
}

function genereazaTabel(xml) {
    var xmlDoc = xml.responseXML;
    
    // Pregătim capul de tabel (th)
    var tabelHTML = `
        <table>
            <thead>
                <tr>
                    <th>Nume</th>
                    <th>Prenume</th>
                    <th>Vârstă</th>
                    <th>Adresă completă</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Extragem toate elementele <persoana> din XML
    var persoane = xmlDoc.getElementsByTagName("persoana");
    
    // Parcurgem fiecare persoană găsită și generăm un rând (tr) în tabel
    for (var i = 0; i < persoane.length; i++) {
        // Extragem datele simple
        var nume = extrageValoare(persoane[i], "nume");
        var prenume = extrageValoare(persoane[i], "prenume");
        var varsta = extrageValoare(persoane[i], "varsta");
        
        // Extragem datele care compun adresa
        var strada = extrageValoare(persoane[i], "strada");
        var numar = extrageValoare(persoane[i], "numar");
        var localitate = extrageValoare(persoane[i], "localitate");
        var judet = extrageValoare(persoane[i], "judet");
        var tara = extrageValoare(persoane[i], "tara");
        
        // Lipim bucățile de adresă într-un text frumos formatat
        var adresaCompleta = strada + " nr. " + numar + ", " + localitate + ", jud. " + judet + ", " + tara;

        tabelHTML += "<tr>";
        tabelHTML += "<td>" + nume + "</td>";
        tabelHTML += "<td>" + prenume + "</td>";
        tabelHTML += "<td>" + varsta + "</td>";
        tabelHTML += "<td>" + adresaCompleta + "</td>";
        tabelHTML += "</tr>";
    }
    
    tabelHTML += "</tbody></table>";
    
    // Înlocuim mesajul "Se încarcă..." cu tabelul proaspăt generat
    document.getElementById("container-tabel").innerHTML = "<h2>Lista Persoane din XML</h2>" + tabelHTML;
}

// Funcție ajutătoare pentru a extrage textul dintre tag-urile XML în mod curat
function extrageValoare(element, numeTag) {
    if (element.getElementsByTagName(numeTag)[0] && element.getElementsByTagName(numeTag)[0].childNodes[0]) {
        return element.getElementsByTagName(numeTag)[0].childNodes[0].nodeValue;
    }
    return "-"; // Dacă lipsește o dată, punem o liniuță pentru a nu strica tabelul
}