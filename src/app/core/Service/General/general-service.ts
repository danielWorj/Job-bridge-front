import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Offre } from '../../Model/Offre';
import { CvPlatform } from '../../Constants/EndPoints';
import { Secteur } from '../../Model/Secteur';
import { Observable } from 'rxjs';
import { ResponseServer } from '../../Model/ResponseServer';
import { Competence } from '../../Model/Competence';
import { Avantage } from '../../Model/Avantage';
import { Technologie } from '../../Model/Technologie';

@Injectable({
  providedIn: 'root',
})
export class GeneralService {
  constructor(private http : HttpClient){

  }


  fetchAllOffre():Observable<Offre[]>{
    return this.http.get<Offre[]>(CvPlatform.Offre.all); 
  }

  fechOffreById(id:number):Observable<Offre>{
    return this.http.get<Offre>(CvPlatform.Offre.findById+id); 
  }
  fetchAllSecteur():Observable<Secteur[]>{
    return this.http.get<Secteur[]>(CvPlatform.Secteur.all); 
  }

  //

  fetchAllCompetenceByOffre(id:number):Observable<Competence[]>{
    return this.http.get<Competence[]>(CvPlatform.Competence.all+id); 
  }

  fetchAllAvantageByOffre(id:number):Observable<Avantage[]>{
    return this.http.get<Avantage[]>(CvPlatform.Avantage.all+id); 
  }

  fetchAllTechnologieByOffre(id:number):Observable<Technologie[]>{
    return this.http.get<Technologie[]>(CvPlatform.Technologie.all+id); 
  }






}
