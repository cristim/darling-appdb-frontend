import { Component, ChangeDetectionStrategy, computed, input, output } from '@angular/core';
import { MatChipListboxChange } from '@angular/material/chips';

import { REPORT_STATUSES } from '../category.service';

/**
 * The compatibility filter of a software listing: one toggle chip per report
 * status, any combination of which can be on. The value is the ?status= query
 * parameter, a comma-separated list such as "platinum,gold,silver"; "" (no chip
 * on) means any status.
 */
@Component({
  selector: 'app-status-filter',
  templateUrl: './status-filter.component.html',
  styleUrls: ['./status-filter.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class StatusFilterComponent {
  readonly value = input<string>('');
  /** Emits the new comma-separated list, best status first; "" for any. */
  readonly valueChange = output<string>();

  protected readonly statuses = REPORT_STATUSES;
  protected readonly selected = computed(() => parseStatusList(this.value()));

  protected onChange(event: MatChipListboxChange) {
    const picked = new Set<string>(event.value ?? []);
    // Emit in REPORT_STATUSES order so the same choice always gives the same URL.
    this.valueChange.emit(REPORT_STATUSES.filter(s => picked.has(s)).join(','));
  }

  protected clear() {
    this.valueChange.emit('');
  }
}

/** Splits a ?status= value into its statuses, ignoring blanks and whitespace. */
export function parseStatusList(value: string | null | undefined): string[] {
  return (value ?? '').split(',').map(s => s.trim()).filter(s => s !== '');
}
