self.addEventListener('message', function(event) 
{
    const produsPrimit = event.data;
    console.log("Worker-ul raportează: Am primit comanda să procesez adăugarea produsului: " + produsPrimit.nume);

    self.postMessage
    ({
        status: "succes",
        produs: produsPrimit,
        mesaj: "Worker-ul a procesat cu succes adăugarea."
    });
});