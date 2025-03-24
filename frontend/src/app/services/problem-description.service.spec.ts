import { TestBed } from '@angular/core/testing';

import { ProblemDescriptionService } from './problem-description.service';

describe('ProblemDescriptionService', () => {
  let service: ProblemDescriptionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProblemDescriptionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
