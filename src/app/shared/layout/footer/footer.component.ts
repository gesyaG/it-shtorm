import {Component, ElementRef, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {FormBuilder, Validators} from "@angular/forms";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {PopupService} from "../../services/popup.service";
import {RequestResponseType} from "../../../../types/request-response.type";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {MatSnackBar} from "@angular/material/snack-bar";

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent implements OnInit {

  FooterForm = this.fb.group({
    name: ['', [Validators.required]],
    phone: ['', [Validators.required]],
  });

  @ViewChild('popup') popup!: TemplateRef<ElementRef>;
  dialogRef: MatDialogRef<any> | null = null;
  popupSuccess: boolean = false;

  constructor(private fb: FormBuilder, private dialog: MatDialog,
              private popupService: PopupService, private _snackBar: MatSnackBar) {
  }

  ngOnInit(): void {
  }

  send() {
    if (this.FooterForm.valid && this.FooterForm.value.name && this.FooterForm.value.phone) {

      const paramsObject: RequestResponseType = {
        name: this.FooterForm.value.name,
        phone: this.FooterForm.value.phone,
        type: "consultation"
      }

      this.popupService.createOrder(paramsObject)
        .subscribe({
          next: () => {
            this.popupSuccess = true;
          },
          error: (errorResponse: HttpErrorResponse) => {
            if (errorResponse.error && errorResponse.error.message) {
              this._snackBar.open(errorResponse.error.message);
            } else {
              this._snackBar.open('Ошибка заявки');
            }
          }
        });
    } else {
      this.FooterForm.markAllAsTouched();
      this._snackBar.open('Заполните необходимые поля');
    }
  }

  closePopup() {
    this.dialogRef?.close(this.popup);
  }

  openPopup() {
    this.popupSuccess = false;
    this.dialogRef = this.dialog.open(this.popup);
  }

}
