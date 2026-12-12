import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FeeLedgerResponse, PaymentResponse } from '@core/models/fee.model';
import {
  ActivityResponse,
  ContactRequest,
  ContactResponse,
  DocumentResponse,
  StudentOverviewResponse,
} from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { FeeService } from '@features/fees/services/fee.service';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-overview',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent, SkeletonLoaderComponent, InrCurrencyPipe],
  templateUrl: './student-overview.component.html',
  styleUrl: './student-overview.component.scss',
})
export class StudentOverviewComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly studentService = inject(StudentService);
  private readonly feeService = inject(FeeService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'OVERVIEW' | 'DOCUMENTS' | 'CONTACTS' | 'ACTIVITY'>('OVERVIEW');
  readonly overview = signal<StudentOverviewResponse | null>(null);
  readonly photoObjectUrl = signal<string | null>(null);
  readonly ledgers = signal<FeeLedgerResponse[]>([]);
  readonly payments = signal<PaymentResponse[]>([]);
  readonly documents = signal<DocumentResponse[]>([]);
  readonly contacts = signal<ContactResponse[]>([]);
  readonly activities = signal<ActivityResponse[]>([]);
  readonly loading = signal(true);

  private studentId = 0;

  // Upload Document form
  docType = 'AADHAAR';
  docTitle = '';

  // Add Contact form
  contactForm: ContactRequest = this.emptyContact();

  ngOnInit(): void {
    this.studentId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.studentId) {
      this.loadAll();
    }
  }

  ngOnDestroy(): void {
    const url = this.photoObjectUrl();
    if (url) URL.revokeObjectURL(url);
  }

  loadAll(): void {
    this.loading.set(true);
    this.studentService.getOverview(this.studentId).subscribe({
      next: (res) => {
        this.overview.set(res.data);
        this.loading.set(false);
        if (res.data?.student?.hasPhoto) {
          this.loadPhoto();
        }
      },
      error: () => this.loading.set(false),
    });

    this.feeService.getStudentLedgers(this.studentId).subscribe({
      next: (res) => this.ledgers.set(res.data ?? []),
    });
    this.feeService.getStudentPayments(this.studentId).subscribe({
      next: (res) => this.payments.set(res.data?.content ?? []),
    });
    this.loadDocuments();
    this.loadContacts();
    this.loadActivity();
  }

  private loadPhoto(): void {
    this.studentService.downloadPhoto(this.studentId).subscribe({
      next: (blob) => {
        const prev = this.photoObjectUrl();
        if (prev) URL.revokeObjectURL(prev);
        this.photoObjectUrl.set(URL.createObjectURL(blob));
      },
      error: () => {},
    });
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.studentService.uploadPhoto(this.studentId, file).subscribe({
      next: () => {
        this.toast.success('Student profile photo updated!');
        this.loadPhoto();
        this.loadActivity();
      },
      error: (err) => this.toast.error(err.error?.message || 'Photo upload failed (JPEG/PNG/WEBP <= 2MB).'),
    });
    input.value = '';
  }

  loadDocuments(): void {
    this.studentService.listDocuments(this.studentId).subscribe({
      next: (res) => this.documents.set(res.data ?? []),
    });
  }

  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.studentService.uploadDocument(this.studentId, this.docType, this.docTitle || file.name, file).subscribe({
      next: () => {
        this.toast.success('Document uploaded to vault!');
        this.docTitle = '';
        this.loadDocuments();
        this.loadActivity();
      },
      error: (err) => this.toast.error(err.error?.message || 'Upload failed (PDF/JPG/PNG <= 5MB).'),
    });
    input.value = '';
  }

  downloadDocument(doc: DocumentResponse): void {
    this.studentService.downloadDocument(this.studentId, doc.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.fileName;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.toast.error('Failed to download document.'),
    });
  }

  deleteDocument(docId: number): void {
    this.studentService.deleteDocument(this.studentId, docId).subscribe({
      next: () => {
        this.toast.success('Document removed.');
        this.loadDocuments();
        this.loadActivity();
      },
    });
  }

  loadContacts(): void {
    this.studentService.listContacts(this.studentId).subscribe({
      next: (res) => this.contacts.set(res.data ?? []),
    });
  }

  addContact(): void {
    this.studentService.addContact(this.studentId, this.contactForm).subscribe({
      next: () => {
        this.toast.success('Parent contact saved!');
        this.contactForm = this.emptyContact();
        this.loadContacts();
        this.loadActivity();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save contact.'),
    });
  }

  deleteContact(contactId: number): void {
    this.studentService.deleteContact(this.studentId, contactId).subscribe({
      next: () => {
        this.toast.success('Contact removed.');
        this.loadContacts();
        this.loadActivity();
      },
    });
  }

  loadActivity(): void {
    this.studentService.getActivityHistory(this.studentId).subscribe({
      next: (res) => this.activities.set(res.data?.content ?? []),
    });
  }


  downloadReceipt(paymentId: number): void {
    this.feeService.downloadReceiptPdf(paymentId).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${paymentId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast.success(`Downloaded receipt-${paymentId}.pdf`);
      },
      error: () => this.toast.error('Failed to download PDF receipt.'),
    });
  }

  reversePayment(paymentId: number): void {
    this.feeService.reversePayment(paymentId).subscribe({
      next: () => {
        this.toast.success('Payment reversed & ledger balance restored.');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Could not reverse payment.'),
    });
  }

  private emptyContact(): ContactRequest {
    return {
      relation: 'FATHER',
      name: '',
      phone: '',
      whatsappNumber: '',
      email: '',
      primaryContact: true,
      whatsappConsent: true,
      smsConsent: true,
      emailConsent: true,
    };
  }
}
