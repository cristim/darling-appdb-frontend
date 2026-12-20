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
  const toggles = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button.toggle'));
  const selectedLabels = () => toggles()
    .filter(t => t.getAttribute('aria-pressed') === 'true')
    .map(t => t.getAttribute('aria-label'));
  const click = (label: string) => toggles().find(t => t.getAttribute('aria-label') === label)!.click();
  const clearButton = () => el().querySelector<HTMLButtonElement>('button.clear')!;

  it('shows every status as a badge toggle under a Compatibility legend, none on by default', () => {
    fixture.detectChanges();
    expect(el().querySelector('fieldset legend')?.textContent?.trim()).toBe('Compatibility');
    expect(toggles().map(t => t.getAttribute('aria-label'))).toEqual(['Platinum', 'Gold', 'Silver', 'Bronze', 'Garbage']);
    expect(toggles().every(t => t.querySelector('app-status-badge mat-icon'))).toBe(true);
    expect(selectedLabels()).toEqual([]);
  });

  it('keeps the clear button laid out but hidden and disabled while nothing is on', () => {
    fixture.detectChanges();
    expect(clearButton().classList).toContain('hidden');
    expect(clearButton().disabled).toBe(true);

    fixture.componentRef.setInput('value', 'gold');
    fixture.detectChanges();
    expect(clearButton().classList).not.toContain('hidden');
    expect(clearButton().disabled).toBe(false);
  });

  it('turns on the toggles listed in the value', () => {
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

  it('clears every status with the clear button', () => {
    fixture.componentRef.setInput('value', 'gold,silver');
    fixture.detectChanges();
    clearButton().click();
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
