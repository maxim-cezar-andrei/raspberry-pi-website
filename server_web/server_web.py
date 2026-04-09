import socket
import os
import gzip
import threading

def trateaza_client(clientsocket):
    # se proceseaza cererea si se citeste prima linie de text
    cerere = ''
    linieDeStart = ''
    while True:
        data = clientsocket.recv(1024)
        if not data:
            break
        cerere = cerere + data.decode()
        print('S-a citit mesajul: \n---------------------------\n' + cerere + '\n---------------------------')
        pozitie = cerere.find('\r\n')
        if (pozitie > -1):
            linieDeStart = cerere[0:pozitie]
            print('S-a citit linia de start din cerere: ##### ' + linieDeStart + ' #####')
            break
    print('S-a terminat citirea.')
    
    if linieDeStart:
        #TODO interpretarea sirului de caractere linieDeStart pentru a extrage numele resursei cerute
        nume_resursa = linieDeStart.split(' ')[1]
        
        if nume_resursa == '/':
            nume_resursa = '/index.html'
            
        cale_fisier = os.path.join(os.path.dirname(__file__), '..', 'continut', nume_resursa[1:])
        
        try:
            with open(cale_fisier, 'rb') as f:
                continut_fisier = f.read()
                
            extensie = os.path.splitext(cale_fisier)[1].lower()
            if extensie == '.html':
                tip_continut = 'text/html'
            elif extensie == '.json':
                tip_continut = 'application/json'
            elif extensie == '.xml':
                tip_continut = 'application/xml'
            elif extensie == '.css':
                tip_continut = 'text/css'
            elif extensie == '.js':
                tip_continut = 'application/javascript'
            elif extensie == '.png':
                tip_continut = 'text/png'
            elif extensie in ['.jpg', '.jpeg']:
                tip_continut = 'text/jpeg'
            elif extensie == '.gif':
                tip_continut = 'text/gif'
            elif extensie == '.ico':
                tip_continut = 'image/x-icon'
            else:
                tip_continut = 'text/plain'

            # Compresarea corpului mesajului de raspuns
            continut_compresat = gzip.compress(continut_fisier)
                
            #TODO trimiterea răspunsului HTTP
            raspuns_header = 'HTTP/1.1 200 OK\r\n'
            raspuns_header += 'Content-Length: ' + str(len(continut_compresat)) + '\r\n'
            raspuns_header += 'Content-Type: ' + tip_continut + '\r\n'
            raspuns_header += 'Content-Encoding: gzip\r\n'
            raspuns_header += 'Server: ServerWebPython\r\n'
            raspuns_header += '\r\n'
            
            clientsocket.sendall(raspuns_header.encode('utf-8') + continut_compresat)
            
        except IOError:
            mesaj_eroare = 'Eroare 404: Resursa nu a fost gasita.'
            raspuns = 'HTTP/1.1 404 Not Found\r\n'
            raspuns += 'Content-Length: ' + str(len(mesaj_eroare.encode('utf-8'))) + '\r\n'
            raspuns += 'Content-Type: text/plain\r\n'
            raspuns += 'Server: ServerWebPython\r\n'
            raspuns += '\r\n'
            raspuns += mesaj_eroare
            
            clientsocket.sendall(raspuns.encode('utf-8'))
            
    clientsocket.close()
    print('S-a terminat comunicarea cu clientul.')

# creeaza un server socket
serversocket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
# specifica ca serverul va rula pe portul 5678, accesibil de pe orice ip al serverului
serversocket.bind(('', 5678))
# serverul poate accepta conexiuni; specifica cati clienti pot astepta la coada
serversocket.listen(5)

while True:
    print('#########################################################################')
    print('Serverul asculta potentiali clienti.')
    # asteapta conectarea unui client la server
    # metoda accept este blocanta => clientsocket, care reprezinta socket-ul
    # corespunzator clientului conectat
    (clientsocket, address) = serversocket.accept()
    print('S-a conectat un client.')
    
    # Creeaza un thread nou pentru a procesa cererea in paralel
    thread_client = threading.Thread(target=trateaza_client, args=(clientsocket,))
    thread_client.start()