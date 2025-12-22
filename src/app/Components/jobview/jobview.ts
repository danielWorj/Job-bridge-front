import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { GeneralService } from '../../core/Service/General/general-service';
import { Avantage } from '../../core/Model/Avantage';
import { Competence } from '../../core/Model/Competence';
import { Technologie } from '../../core/Model/Technologie';
import { Offre } from '../../core/Model/Offre';
import { FormBuilder, FormControl, FormGroup, FormsModule } from '@angular/forms';
import { CandidatureService } from '../../core/Service/Candidature/candidature-service';
import { ResponseServer } from '../../core/Model/ResponseServer';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-jobview',
  imports: [FormsModule],
  templateUrl: './jobview.html',
  styleUrl: './jobview.css',
})
export class Jobview implements OnInit {
  applyJobForm!: FormGroup;

  searchTerm = '';
  selectedJobId: number | null = null;
  isMobile = false;
  showDetails = false;

  // Signaux
  listOffre = signal<Offre[]>([]);
  offreSelected = signal<Offre | undefined>(undefined);
  showDetail = signal<boolean>(false);
  isLoadingDetails = signal<boolean>(false);
  successApplyForAJob = signal<boolean>(false);
  currentDateString = signal('');

  listCompetence = signal<Competence[]>([]);
  listAvantage = signal<Avantage[]>([]);
  listTechnologie = signal<Technologie[]>([]);

  constructor(
    private fb: FormBuilder,
    private configurationService: GeneralService,
    private candidatureService: CandidatureService, 
    private cdr: ChangeDetectorRef 
  ) {
    this.getAllOffre();

    this.applyJobForm = this.fb.group({
      id: new FormControl(),
      localDate: new FormControl(),
      status: new FormControl(),
      candidat: new FormControl(),
      offre: new FormControl(),
    });

    this.getCurrentDate();
  }

  ngOnInit(): void {
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
  }

  getAllOffre() {
    this.configurationService.fetchAllOffre().subscribe({
      next: (data: Offre[]) => {
        this.listOffre.set(data);
        console.log('Offres chargées:', data);
      },
      error: () => {
        console.log('Get all offres : failed');
      }
    });
  }

  findDetailOffre(o: Offre) {
  console.log('=== DÉBUT findDetailOffre ===');
  console.log('Offre cliquée:', o);
  
  // Mettre à jour l'ID sélectionné
  this.selectedJobId = o.id;
  console.log('selectedJobId mis à jour:', this.selectedJobId);

  // Réinitialiser le succès de candidature
  this.successApplyForAJob.set(false);
  //alert(this.successApplyForAJob());

  // Afficher immédiatement le panneau de détails
  this.showDetail.set(true);
  console.log('showDetail mis à true');

  // Indiquer que le chargement est en cours
  this.isLoadingDetails.set(true);
  console.log('isLoadingDetails mis à true');

  //this.cdr.detectChanges();
  // Réinitialiser les listes
  this.listCompetence.set([]);
  this.listAvantage.set([]);
  this.listTechnologie.set([]);

  console.log('Lancement des requêtes parallèles...');

  // Charger l'offre complète et ses détails en parallèle
  forkJoin({
    offre: this.configurationService.fechOffreById(o.id),
    competences: this.configurationService.fetchAllCompetenceByOffre(o.id),
    avantages: this.configurationService.fetchAllAvantageByOffre(o.id),
    technologies: this.configurationService.fetchAllTechnologieByOffre(o.id)
  }).subscribe({
    next: (result) => {
      console.log('=== RÉSULTATS REÇUS ===');
      console.log('Offre complète:', result.offre);
      console.log('Compétences:', result.competences);
      console.log('Avantages:', result.avantages);
      console.log('Technologies:', result.technologies);

      // Mettre à jour toutes les données en même temps
      this.offreSelected.set(result.offre);
      console.log('offreSelected après set:', this.offreSelected());
      
      this.listCompetence.set(result.competences);
      console.log('listCompetence après set:', this.listCompetence());
      
      this.listAvantage.set(result.avantages);
      console.log('listAvantage après set:', this.listAvantage());
      
      this.listTechnologie.set(result.technologies);
      console.log('listTechnologie après set:', this.listTechnologie());

      // Arrêter l'indicateur de chargement
      this.isLoadingDetails.set(false);
      console.log('isLoadingDetails mis à false');

      console.log('=== FIN SUCCÈS ===');

      // Scroll vers les détails sur mobile
      if (this.isMobile) {
        setTimeout(() => {
          document.querySelector('.job-details')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    },
    error: (err) => {
      console.error('=== ERREUR ===');
      console.error('Erreur lors du chargement des détails:', err);
      this.isLoadingDetails.set(false);
    }
  });
}


  applyInProcess = signal<boolean>(false);

  applyingForAJob() {
    this.successApplyForAJob.set(true);

    this.applyInProcess.set(true); 

    const min = 1;
    const max = 3;
    const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;

    let idCandidat = sessionStorage.getItem('idCandidat');
    let id = idCandidat ? parseInt(idCandidat) : randomNumber;

    const formData: FormData = new FormData();

    this.applyJobForm.controls['offre'].setValue(this.offreSelected()!.id);
    this.applyJobForm.controls['candidat'].setValue(id);
    this.applyJobForm.controls['status'].setValue(1);

    formData.append("candidature", JSON.stringify(this.applyJobForm.value));

    this.candidatureService.applyToAJob(formData).subscribe({
      next: (data: ResponseServer) => {
        if (data.status) {
          this.applyInProcess.set(false);
          
          // Sauvegarder l'ID du candidat pour les prochaines candidatures
          if (!sessionStorage.getItem('idCandidat')) {
            sessionStorage.setItem('idCandidat', id.toString());
          }
        }
      },
      error: () => {
        console.log('Create Candidature failed');
      }
    });
  }

  getCurrentDate() {
    const currentDate: Date = new Date();
    const usDate = new Intl.DateTimeFormat('fr-FR').format(currentDate);
    this.currentDateString.set(usDate);
  }

  checkMobile(): void {
    if (typeof window !== 'undefined') {
      this.isMobile = window.innerWidth <= 992;
    }
  }

  getCompanyInitial(company: string | null | undefined): string {
    if (!company || company.trim().length === 0) {
      return '?';
    }
    return company.trim().charAt(0).toUpperCase();
  }

  closeSlide() {
    this.showDetail.set(false);
    this.successApplyForAJob.set(false);
    this.selectedJobId = null;
    
    if (this.isMobile) {
      document.body.style.overflow = 'auto';
    }
  }

  get filteredJobs(): Offre[] {
    if (!this.searchTerm) {
      return this.listOffre();
    }

    const term = this.searchTerm.toLowerCase();
    return this.listOffre().filter(job =>
      job.intitule.toLowerCase().includes(term) ||
      job.entreprise.toLowerCase().includes(term) ||
      job.localisation.toLowerCase().includes(term)
    );
  }
}