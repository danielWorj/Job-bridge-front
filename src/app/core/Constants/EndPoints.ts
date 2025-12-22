// const apiUrl = "https://job-bridge-api.onrender.com/api/rhassistant";
// const host = "https://job-bridge-api.onrender.com";
const apiUrl = "http://localhost:8080/api/rhassistant";
const host = "http://localhost:8080";
const posteurl = `${apiUrl}/offre`;


export const CvPlatform = {
    candidature:{
        create: `${apiUrl}/user/candidat/create`, 
        all : `${apiUrl}/candidature/all/bycandidat/`
    }, 

    applyForAJob: {
        create : `${apiUrl}/candidature/create/platform`
    }, 

    Offre : {
        all :`${posteurl}/all`,
        findById :`${posteurl}/byid/`,
        create :`${posteurl}/create`,
        delete :`${posteurl}/delete/`,
        count : `${posteurl}/count`
    },

    
    Competence : {
        all : `${posteurl}/competence/all/byoffre/`,
        create : `${posteurl}/competence/create`,
        delete : `${posteurl}/competence/delete/`,
    },

    Avantage : {
        all : `${posteurl}/avantage/all/byoffre/`,
        create : `${posteurl}/avantage/create`,
        delete : `${posteurl}/avantage/delete/`,
    }, 
    Technologie : {
        all : `${posteurl}/technologie/all/byoffre/`,
        create : `${posteurl}/technologie/create`,
        delete : `${posteurl}/technologie/delete/`,
    }, 


    Secteur : {
        all :`${posteurl}/secteur/all`,
        create :`${posteurl}/secteur/create`,
        delete :`${posteurl}/secteur/delete/`,
    },

    Extract :{
        TextFromCv : `${host}/api/pdf/extract`, 
        
    },
    AnylyseIA:{
        analyseCv : `${host}/job/pointamelioration/cv-offre`,//Points a ameliorer dans le cv
    }
    
}