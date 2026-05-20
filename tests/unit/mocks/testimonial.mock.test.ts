import { expect, it, describe } from '@jest/globals';
import {
  testimonialMockFactory,
  createMockTestimonials,
  mockTestimonialsPT,
  mockTestimonials,
} from '@mocks/testimonial.mock';

describe('Testimonial Mock Factory', () => {
  it('should create a testimonial with default values', () => {
    const testimonial = testimonialMockFactory();
    expect(testimonial).toBeDefined();
    expect(testimonial.id).toBe(1);
    expect(testimonial.author).toBe('John Doe');
    expect(testimonial.text).toBe(
      'This is an amazing service that changed my life.'
    );
    expect(testimonial.avatar).toBe('1');
  });

  it('should create a testimonial with custom values', () => {
    const testimonial = testimonialMockFactory({
      id: 5,
      author: 'Jane Smith',
      text: 'Custom testimonial text',
      avatar: '7',
    });
    expect(testimonial.id).toBe(5);
    expect(testimonial.author).toBe('Jane Smith');
    expect(testimonial.text).toBe('Custom testimonial text');
    expect(testimonial.avatar).toBe('7');
  });

  it('should create multiple testimonials', () => {
    const testimonials = createMockTestimonials(5);
    expect(testimonials).toHaveLength(5);
    expect(testimonials[0].id).toBe(1);
    expect(testimonials[4].id).toBe(5);
  });

  it('should have correct Portuguese testimonials data', () => {
    expect(mockTestimonialsPT).toHaveLength(3);
    expect(mockTestimonialsPT[0].author).toBe('Lucas M.');
    expect(mockTestimonialsPT[1].author).toBe('Bia Rodrigues');
    expect(mockTestimonialsPT[2].author).toBe('Gabriel F.');
  });

  it('should have correct English testimonials data', () => {
    expect(mockTestimonials).toHaveLength(3);
    expect(mockTestimonials[0].author).toBe('Lucas M.');
    expect(mockTestimonials[1].author).toBe('Bia Rodrigues');
    expect(mockTestimonials[2].author).toBe('Gabriel F.');
  });

  it('should have matching avatar values across languages', () => {
    expect(mockTestimonialsPT[0].avatar).toBe(mockTestimonials[0].avatar);
    expect(mockTestimonialsPT[1].avatar).toBe(mockTestimonials[1].avatar);
    expect(mockTestimonialsPT[2].avatar).toBe(mockTestimonials[2].avatar);
  });
});
