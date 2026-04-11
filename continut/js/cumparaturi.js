// --- 1. CLASA DE BAZĂ (Entitatea) ---
class Produs {
    constructor(id, nume, cantitate) {
        this.id = id;
        this.nume = nume;
        this.cantitate = Number(cantitate);
    }
}

// --- 2. ARHITECTURA OOP PENTRU STOCARE (Tema 3) ---

// Clasa Părinte
class Stocare {
    salveaza(produs) { throw new Error("Metoda 'salveaza' trebuie implementată!"); }
    sterge(index) { throw new Error("Metoda 'sterge' trebuie implementată!"); }
    modificaCantitate(index, valoare) { throw new Error("Metoda 'modificaCantitate' trebuie implementată!"); }
    incarcaTot() { throw new Error("Metoda 'incarcaTot' trebuie implementată!"); }
}

// Clasa Copil 1: LocalStorage (Vechea noastră logică)
class StocareLocalStorage extends Stocare {
    salveaza(produs) {
        return new Promise((resolve, reject) => {
            try {
                let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
                let produsExistent = lista.find(p => p.nume.toLowerCase() === produs.nume.toLowerCase());

                if (produsExistent) {
                    produsExistent.cantitate += produs.cantitate;
                } else {
                    produs.id = lista.length > 0 ? Math.max(...lista.map(p => p.id)) + 1 : 1;
                    lista.push(produs);
                }

                localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
                resolve("✅ [LocalStorage] Produs salvat!");
            } catch (eroare) {
                reject("❌ Eroare: " + eroare);
            }
        });
    }

    sterge(index) {
        let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
        lista.splice(index, 1);
        localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
        afiseazaCumparaturi(); 
    }

    modificaCantitate(index, valoare) {
        let lista = JSON.parse(localStorage.getItem('listaCumparaturi')) || [];
        lista[index].cantitate += valoare;
        if (lista[index].cantitate < 1)
        {
            //lista[index].cantitate = 1;
            this.sterge(index);
            return;
        }
            
        localStorage.setItem('listaCumparaturi', JSON.stringify(lista));
        afiseazaCumparaturi(); 
    }
    
    incarcaTot() {
        return Promise.resolve(JSON.parse(localStorage.getItem('listaCumparaturi')) || []);
    }
}

// Clasa Copil 2: IndexedDB (Logica nouă și avansată)
class StocareIndexedDB extends Stocare {
    constructor() {
        super();
        this.dbName = "MagazinDB";
        this.dbVersion = 1;
        this.storeName = "cumparaturi";
    }

    // Funcție internă care deschide ușa bazei de date
    deschideDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    // Creăm tabelul și îi spunem să genereze ID-uri automat (autoIncrement)
                    db.createObjectStore(this.storeName, { keyPath: "id", autoIncrement: true });
                }
            };

            request.onsuccess = (event) => resolve(event.target.result);
            request.onerror = (event) => reject("❌ Eroare la deschiderea IndexedDB");
        });
    }

    salveaza(produs) {
        return this.deschideDB().then(db => {
            return new Promise((resolve, reject) => {
                const tranzactie = db.transaction(this.storeName, "readwrite");
                const store = tranzactie.objectStore(this.storeName);
                
                // Căutăm toate produsele ca să vedem dacă există deja
                const cerereToate = store.getAll();
                cerereToate.onsuccess = () => {
                    const lista = cerereToate.result;
                    let produsExistent = lista.find(p => p.nume === produs.nume);

                    if (produsExistent) {
                        produsExistent.cantitate += produs.cantitate;
                        store.put(produsExistent); // Update
                    } else {
                        delete produs.id; // Ștergem ID-ul fals de la noi ca să-i lăsăm pe ei să genereze unul
                        store.add(produs); // Insert nou
                    }
                };

                tranzactie.oncomplete = () => resolve("✅ [IndexedDB] Produs salvat cu succes!");
                tranzactie.onerror = (eroare) => reject(eroare);
            });
        });
    }

    incarcaTot() {
        return this.deschideDB().then(db => {
            return new Promise((resolve, reject) => {
                const tranzactie = db.transaction(this.storeName, "readonly");
                const store = tranzactie.objectStore(this.storeName);
                const cerere = store.getAll();

                cerere.onsuccess = () => resolve(cerere.result);
                cerere.onerror = () => reject("Eroare la citire");
            });
        });
    }

    sterge(index) {
        this.incarcaTot().then(lista => {
            if(lista[index]) {
                const idReal = lista[index].id;
                this.deschideDB().then(db => {
                    const tranzactie = db.transaction(this.storeName, "readwrite");
                    tranzactie.objectStore(this.storeName).delete(idReal);
                    tranzactie.oncomplete = () => afiseazaCumparaturi();
                });
            }
        });
    }

    modificaCantitate(index, valoare) {
        this.incarcaTot().then(lista => {
            if(lista[index]) {
                let produs = lista[index];
                produs.cantitate += valoare;
                if (produs.cantitate < 1) 
                {
                    //produs.cantitate = 1;
                    this.sterge(index);
                    return;
                }
                this.deschideDB().then(db => {
                    const tranzactie = db.transaction(this.storeName, "readwrite");
                    tranzactie.objectStore(this.storeName).put(produs);
                    tranzactie.oncomplete = () => afiseazaCumparaturi();
                });
            }
        });
    }
}

// --- 3. CONTROLLER (Dispeceratul Principal) ---

// Inițializare Web Worker
let myWorker;
if (typeof(Worker) !== "undefined") {
    myWorker = new Worker("js/worker.js");
    myWorker.onmessage = function(event) {
        if(event.data.status === "succes") {
            const produsAprobat = event.data.produs;
            const stocare = getMetodaStocareCurenta();
            
            stocare.salveaza(produsAprobat).then((mesaj) => {
                console.log(mesaj); 
                document.getElementById("nume-produs").value = "";
                document.getElementById("cantitate-produs").value = "";                    
                afiseazaCumparaturi();
            });
        }
    };
}

// Aflăm pe ce mod funcționăm (Selectorul din pagină)
function getMetodaStocareCurenta() {
    const selector = document.getElementById("metoda-stocare");
    const metodaAleasa = selector ? selector.value : 'local'; 
    return (metodaAleasa === 'local') ? new StocareLocalStorage() : new StocareIndexedDB();
}

function adaugaProdus() {
    const nume = document.getElementById("nume-produs").value.trim().toUpperCase();
    const cantitateInput = document.getElementById("cantitate-produs").value.trim();

    if (nume === "" || cantitateInput === "") return alert("Completează ambele câmpuri!");
    if (isNaN(cantitateInput) || Number(cantitateInput) <= 0) return alert("Număr invalid!");

    const produsNou = new Produs(0, nume, cantitateInput);

    if(myWorker) {
        myWorker.postMessage(produsNou);
    } else {
        getMetodaStocareCurenta().salveaza(produsNou).then(afiseazaCumparaturi);
    }
}

function stergeProdus(index) {
    getMetodaStocareCurenta().sterge(index);
}

function modificaCantitate(index, valoare) {
    getMetodaStocareCurenta().modificaCantitate(index, valoare);
}

// Funcția de desenare a devenit mai inteligentă (Asincronă)
function afiseazaCumparaturi() {
    const tabel = document.getElementById("corp-tabel-cumparaturi");
    if (!tabel) return;

    const stocare = getMetodaStocareCurenta();
    
    // Așteptăm ca baza de date să ne dea produsele, apoi desenăm
    stocare.incarcaTot().then(lista => {
        tabel.innerHTML = "";
        lista.forEach((produs, index) => {
            tabel.innerHTML += `
                <tr>
                    <td>${index + 1}.</td>
                    <td>${produs.nume}</td>
                    <td class="celula-cantitate">
                        <button type="button" class="buton-cantitate" onclick="modificaCantitate(${index}, -1)">-</button>
                        <span class="text-cantitate">${produs.cantitate}</span>
                        <button type="button" class="buton-cantitate" onclick="modificaCantitate(${index}, 1)">+</button>
                    </td>
                    <td>
                        <button type="button" class="buton-sterge" onclick="stergeProdus(${index})">✖</button>
                    </td>
                </tr>
            `;
        });
    });
}

// Dacă utilizatorul schimbă meniul, desenăm automat tabelul pentru noua bază de date
const selector = document.getElementById("metoda-stocare");
if(selector) selector.addEventListener("change", afiseazaCumparaturi);

// Afișăm tabelul imediat ce s-a încărcat scriptul
afiseazaCumparaturi();