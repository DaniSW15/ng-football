import { required, schema } from '@angular/forms/signals';
import { applyUuidRule } from '@shared';
import { ReportTargetFormModel } from '@reports/domain/report-model';

export const reportTargetSchema = schema<ReportTargetFormModel>((request) => {
  required(request.targetId, {
    message: 'Selecciona un registro o introduce su UUID',
  });
  applyUuidRule(request.targetId, 'El identificador de destino debe ser un UUID válido');
  required(request.format, {
    message: 'Selecciona un formato de salida',
  });
});
