import { Component, ChangeDetectionStrategy } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';

import { ZardCommandOptionComponent } from './command-option.component';

@Component({
  selector: 'test-host-component',
  imports: [ZardCommandOptionComponent, NgIcon],
  template: `
    <z-command-option
      zLabel="Test Option"
      zValue="test-value"
      zShortcut="⌘K"
      zIcon="lucideSearch"
      [zDisabled]="disabled"
      variant="default"
    />
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  viewProviders: [provideIcons({ lucideSearch })],
})
class TestHostComponent {
  disabled = false;
}

describe('ZardCommandOptionComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: ZardCommandOptionComponent;
  let hostComponent: TestHostComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    component = fixture.debugElement.query(By.directive(ZardCommandOptionComponent)).componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label text', () => {
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('Test Option');
  });

  it('should show shortcut when provided', () => {
    const element = fixture.nativeElement;
    expect(element.textContent).toContain('⌘K');
  });

  it('should show icon when provided', () => {
    const iconElement = fixture.nativeElement.querySelector('ng-icon');
    expect(iconElement).toBeTruthy();
  });

  it('should apply disabled state', () => {
    hostComponent.disabled = true;
    fixture.detectChanges();

    const optionElement = fixture.nativeElement.querySelector('[role="option"]');
    expect(optionElement.getAttribute('data-disabled')).toBe('true');
  });

  describe('scrollIntoView', () => {
    const originalMatchMedia = globalThis.matchMedia;

    afterEach(() => {
      globalThis.matchMedia = originalMatchMedia;
    });

    it.each([
      { reduced: false, behavior: 'smooth' },
      { reduced: true, behavior: 'instant' },
    ])('should scroll with "$behavior" when reduced motion is $reduced', ({ reduced, behavior }) => {
      globalThis.matchMedia = ((query: string) => ({
        matches: reduced && query.includes('prefers-reduced-motion'),
        media: query,
      })) as unknown as typeof matchMedia;
      const element = fixture.debugElement.query(By.directive(ZardCommandOptionComponent)).nativeElement as HTMLElement;
      element.scrollIntoView = jest.fn();

      component.scrollIntoView();

      expect(element.scrollIntoView).toHaveBeenCalledWith({ behavior, block: 'nearest' });
    });
  });

  it('should apply selected state', () => {
    component.setSelected(true);
    fixture.detectChanges();

    const optionElement = fixture.nativeElement.querySelector('[role="option"]');
    expect(optionElement.getAttribute('aria-selected')).toBe('true');
  });

  it('should have proper ARIA attributes', () => {
    const optionElement = fixture.nativeElement.querySelector('[role="option"]');
    expect(optionElement).toBeTruthy();
    expect(optionElement.getAttribute('aria-selected')).toBe('false');
  });

  it('should handle click interaction', () => {
    jest.spyOn(component, 'onClick');
    const optionElement = fixture.nativeElement.querySelector('[role="option"]');

    optionElement.click();
    expect(component.onClick).toHaveBeenCalled();
  });
});
