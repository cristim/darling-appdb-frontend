import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusFilterComponent, parseStatusList } from './status-filter.component';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';
import { MaterialModule } from '../material.module';

describe('StatusFilterComponent', () => {
  let fixture: ComponentFixture<StatusFilterComponent>;
  let emitted: string[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MaterialModule],
      declarations: [StatusFilterComponent, StatusBadgeComponent]
    });
    fixture = TestBed.createComponent(StatusFilterComponent);
    emitted = [];
    fixture.componentInstance.valueChange.subscribe(v => emitted.push(v));
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const chips = () => Array.from(el().querySelectorAll<HTMLElement>('mat-chip-option'));
  const chip = (label: string) => chips().find(c => c.textContent?.includes(label))!;
  const selectedLabels = () => chips()
    .filter(c => c.classList.contains('mat-mdc-chip-selected'))
    .map(c => c.textContent!.replace(/military_tech|delete/g, '').trim());
  const click = (label: string) => chip(label).querySelector<HTMLElement>('button')!.click();

  it('shows every status as a badge chip, none on by default', () => {
    fixture.detectChanges();
    expect(chips().length).toBe(5);
    expect(chips().every(c => c.querySelector('app-status-badge mat-icon'))).toBe(true);
    expect(selectedLabels()).toEqual([]);
    expect(el().querySelector('button.clear')).toBeNull();
  });

  it('turns on the chips listed in the value', () => {
    fixture.componentRef.setInput('value', 'silver,platinum');
    fixture.detectChanges();
    expect(selectedLabels()).toEqual(['Platinum', 'Silver']);
  });

  it('adds a clicked status, in best-first order', () => {
    fixture.componentRef.setInput('value', 'silver');
    fixture.detectChanges();
    click('Gold');
    expect(emitted).toEqual(['gold,silver']);
  });

  it('removes a clicked status that was on, and gives "" when none is left', () => {
    fixture.componentRef.setInput('value', 'gold');
    fixture.detectChanges();
    click('Gold');
    expect(emitted).toEqual(['']);
  });

  it('clears every status with the Clear button', () => {
    fixture.componentRef.setInput('value', 'gold,silver');
    fixture.detectChanges();
    el().querySelector<HTMLElement>('button.clear')!.click();
    expect(emitted).toEqual(['']);
  });
});

describe('parseStatusList', () => {
  it('splits on commas and drops blanks', () => {
    expect(parseStatusList(' gold, ,silver,')).toEqual(['gold', 'silver']);
    expect(parseStatusList('')).toEqual([]);
    expect(parseStatusList(null)).toEqual([]);
  });
});
