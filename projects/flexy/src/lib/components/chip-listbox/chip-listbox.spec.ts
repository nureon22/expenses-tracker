import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyChipListbox } from './chip-listbox';

describe('ChipListbox', () => {
  let component: FlexyChipListbox;
  let fixture: ComponentFixture<FlexyChipListbox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyChipListbox],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyChipListbox);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
