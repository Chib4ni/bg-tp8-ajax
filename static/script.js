// =============================================================================
// script.js : logique de la SPA Gestion Persons (AJAX + Service Web REST)
// TP 8 - Programmation Avancée (PRAVAN) - USTHB
// =============================================================================

// ---------------------- Variables globales ----------------------
var persons = [];       // Tableau JS qui contient les personnes affichées
var lignes = 0;         // Nombre de lignes du tableau HTML
var total_points = 0;   // Somme des points
var httpRequest;        // Objet XMLHttpRequest utilisé pour les requêtes AJAX


// Appel de init()
init();

// init() : exécutée au chargement de la page
function init(){
    // On charge directement les données sans appuyer sur Actualiser
    getPersons();
}


// ---------------------- Actualiser ----------------------
function actualiser(){
    // getPersons va récupérer les données du Serveur
    getPersons();
}


// ---------------------- Lecture (GET) ----------------------
function getPersons(){
    // Requête AJAX get Persons
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons() {
    // Récupérer l'élément tableau
    const table = document.getElementsByTagName("table")[0];
    // Récupérer les lignes (sans l'entête)
    rows = table.getElementsByClassName("row");
    // Tant qu'il reste des lignes, on supprime la première
    // (la collection "rows" se met à jour automatiquement après chaque remove)
    while(rows.length > 0){
        rows[0].remove(); // Supprimer les lignes
    }

    // réinitialiser les compteurs
    lignes = 0;
    total_points = 0;

    // Ce que je fais quand la réponse arrive
    // Etape 1: Je vérifie que ma requête est satisfaite entièrement
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2: Traiter la réponse
        if (httpRequest.status === 200) {

            // Réponse bien reçu
            // Etape 3: Extraire le contenu de la réponse (JSON)
            reponse = httpRequest.responseText;

            // Etape 4: Parser JSON en Tableau JS
            persons = JSON.parse(reponse);

            // Etape 5: Parcourir le tableau et mettre à jour le DOM
            for(person of persons){
                // doInsert va insérer la personne dans le tableau HTML
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}


// ---------------------- Insertion dans le tableau HTML ----------------------
function doInsert(id, nom, prenom, points){
    lignes++;

    //num = lignes;

    total_points = total_points + points;

    // On passe le id en paramètre à doInsertRowTable
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Dessine une ligne du tableau HTML (6 colonnes)
function doInsertRowTable(num, nom, prenom, points){
    // Récupérer le tableau
    table = document.getElementsByTagName("table")[0];

    // Créer la ligne (classe "row" pour la retrouver facilement)
    row = document.createElement("tr");
    row.setAttribute("class", "row");

    // Créer les 6 colonnes
    col1 = document.createElement("td");
    col2 = document.createElement("td");
    col3 = document.createElement("td");
    col4 = document.createElement("td");
    col5 = document.createElement("td");
    col6 = document.createElement("td");

    // Remplir les colonnes avec les valeurs
    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Case à cocher pour sélectionner la ligne
    var chkbox = document.createElement("input");
    chkbox.setAttribute("type", "checkbox");
    col5.append(chkbox);

    // Créer le bouton Edit
    var btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit"; // Remplir son texte
    btnEdit.onclick = function() { // Lui associer un événement onclick
        editRow(btnEdit); // Appeller une fonction editRow(btnEdit)
                          // On lui passera le bouton lui même en paramètre
                          // afin que l'on puisse remonter au parent (parentNode),
                          // et lire les autres colonnes
    };
    col6.append(btnEdit);

    // Appliquer les classes CSS de chaque colonne
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    // Ajouter les colonnes à la ligne
    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    row.append(col6);

    // Ajouter la ligne au tableau
    table.append(row);
}

// Met à jour le résumé (nombre de lignes et total des points)
function update_summary(){
    document.getElementById("p2").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}


// ---------------------- Ajout (POST) ----------------------
function doNewData(){
    // Récupérer les champs du formulaire d'ajout
    elt_nom = document.getElementById("form_nom");
    elt_prenom = document.getElementById("form_prenom");
    elt_points = document.getElementById("form_points");

    // Récupérer leurs valeurs
    nom = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    // Vérifier que le formulaire est complet
    if(nom=="" || prenom=="" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else{

        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Préciser le type de contenu à envoyer: ici, c'est un formulaire
        // Remarque: on aurait pu envoyer les données sous forme de JSON (application/json),
        //           et les parser dans le serveur
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                resp = JSON.parse(httpRequest.response);
                // Voyez ici l'utilité de retourner l'id de la ligne créée
                // Ca nous permet ici de la récupérer, et l'insérer avec les autres données
                id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        // Données du formulaire envoyées dans le corps de la requête
        var data = "valNom="+nom
                 +"&valPrenom="+prenom
                 +"&valPoints="+points;

        httpRequest.send(data);

        // Vider les champs après l'envoi
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}


// ---------------------- Suppression (DELETE) ----------------------
function deleteRow(){
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        table = document.getElementsByTagName("table")[0];
        rows = table.getElementsByClassName("row");
        let i=0;
        while(i<rows.length){
            // La case à cocher est dans la 5ème colonne (childNodes[4])
            // (la dernière colonne est maintenant la colonne Edit)
            if(rows[i].childNodes[4].firstChild.checked){
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Récupérer la valeur de la première colonne (id)
                id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id); // On mettra la logique AJAX dans deletePerson(id)

                rows[i].remove();
                persons.splice(i,1);
                i--;
                lignes--;
            }
            i++;
        }
        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}

function deletePerson(id){
    // Requête AJAX delete Person
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/'+id);
    httpRequest.send();
}


// ---------------------- Console Tableau ----------------------
function consoleTableau(){
    // Afficher le contenu du tableau persons dans la console
    console.log(persons);
}


// ---------------------- Edition (PUT) ----------------------
function editRow(btnEdit){

    // Afficher le formulaire d'édition
    document.getElementById("form_edit_container").hidden=false;
    // Cacher le formulaire d'ajout
    document.getElementById("form_container").hidden=true;

    // Récupérer la ligne tr, en navigant dans les parent de btnEdit
    tr = btnEdit.parentNode.parentNode;

    // Récupérer les valeurs des colonnes en navigant dans les childNodes
    td_id     = tr.childNodes[0];
    td_nom    = tr.childNodes[1];
    td_prenom = tr.childNodes[2];
    td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire d'édition avec les valeurs des colonnes à éditer
    elt_id.value     = td_id.innerText;
    elt_nom.value    = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}

function annulerEdit(){
    // Cacher le formulaire d'édition et réafficher le formulaire d'ajout
    document.getElementById("form_edit_container").hidden=true;
    document.getElementById("form_container").hidden=false;
}

function doEditData(){
    // Récupérer les champs du formulaire d'édition
    elt_id     = document.getElementById("form_edit_id");
    elt_nom    = document.getElementById("form_edit_nom");
    elt_prenom = document.getElementById("form_edit_prenom");
    elt_points = document.getElementById("form_edit_points");

    // Récupérer leur valeur
    id     = elt_id.value;
    nom    = elt_nom.value;
    prenom = elt_prenom.value;
    points = parseInt(elt_points.value);

    if(nom=="" || prenom=="" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else{
        // Si les champs sont bien remplis
        // Envoyer la requête PUT avec les valeurs récupérées (suivant AJAX)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "api/persons/"+id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Une fois la requête exécutée, j'appelle la fonction actualiser (pour recharger les données)
        httpRequest.onreadystatechange = actualiser;

        var data = "valNom="+nom
                 +"&valPrenom="+prenom
                 +"&valPoints="+points;

        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Je masque à nouveau le formulaire d'édition
        document.getElementById("form_edit_container").hidden=true;
        document.getElementById("form_container").hidden=false;
    }
}
